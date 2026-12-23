import type { Metadata } from "next";
import { UserSearch } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { SearchBox } from "@/components/admin/search-box";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { Tabs } from "@/components/ui/tabs";
import { switchUser } from "@/lib/actions/admin";
import { getPeople } from "@/lib/admin";
import { apiAsUser } from "@/lib/api";
import { one, paginate, withQuery } from "@/lib/catalog";
import { date } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import type { SellerProfile, VetProfile } from "@/types/api";

export const metadata: Metadata = { title: "People" };

const tabs = [
  ["", "All"],
  ["sellers", "Sellers"],
  ["vets", "Vets"],
  ["blocked", "Blocked"],
];

export default async function UsersPage({ searchParams }: PageProps<"/admin/users">) {
  const query = await searchParams;
  const show = one(query, "show");
  const q = one(query, "q").toLowerCase();
  const [me, people, sellers, vets] = await Promise.all([
    requireAdmin(),
    getPeople(),
    apiAsUser<SellerProfile[]>("/admin/sellers?status=approved"),
    apiAsUser<VetProfile[]>("/admin/vets?status=approved"),
  ]);
  const shop = new Map(sellers.map((seller) => [seller.user_id, seller.shop_name]));
  const vet = new Set(vets.map((profile) => profile.user_id));

  const found = [...people.values()].filter((user) => !q || [user.name, user.email, user.phone, shop.get(user.id)].some((value) => value?.toLowerCase().includes(q)));
  const inTab = (id: string, active: boolean, tab: string) => (tab === "sellers" ? shop.has(id) : tab === "vets" ? vet.has(id) : tab === "blocked" ? !active : true);
  const list = paginate(
    found.filter((user) => inTab(user.id, user.is_active, show)),
    one(query, "page"),
    20,
  );

  return (
    <>
      <Heading title="People" />
      <SearchBox label="Search people" placeholder="Name, email, phone or shop" />
      <div className="mt-4">
        <Tabs label="Kind of person" active={show} tabs={tabs.map(([value, label]) => ({ value, label, count: found.filter((user) => inTab(user.id, user.is_active, value)).length, href: withQuery("/admin/users", { q }, { show: value }) }))} />
      </div>
      {list.items.length === 0 ? (
        <Empty icon={UserSearch} title={q ? `Nobody matches “${q}”` : "Nobody here"} />
      ) : (
        <ul className="divide-y divide-line">
          {list.items.map((user) => (
            <li key={user.id} className="grid grid-cols-[2.75rem_1fr] items-center gap-x-4 gap-y-3 py-4 sm:grid-cols-[2.75rem_1fr_auto]">
              <Avatar name={user.name} />
              <div>
                <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="font-bold text-ink">{user.name}</span>
                  {user.role === "admin" && <Badge tone="info">Admin</Badge>}
                  {shop.has(user.id) && <Badge tone="info">{shop.get(user.id)}</Badge>}
                  {vet.has(user.id) && <Badge tone="info">Vet</Badge>}
                  {!user.is_active && <Badge tone="bad">Blocked</Badge>}
                </p>
                <p className="break-all text-[15px]">
                  {user.email}
                  {user.phone && (
                    <>
                      ,{" "}
                      <a href={`tel:${user.phone}`} className="text-link whitespace-nowrap">
                        {user.phone}
                      </a>
                    </>
                  )}
                </p>
                <p className="text-sm text-muted">Joined {date(user.created_at)}</p>
              </div>
              <div className="col-start-2 sm:col-start-3">
                {user.id === me.id ? (
                  <span className="text-[15px] text-muted">You</span>
                ) : user.is_active ? (
                  <ConfirmButton look="danger" action={switchUser.bind(null, user.id, false)} title={`Block ${user.name}?`} question="They can not log in any more. Their old orders and listings stay. You can undo this later." confirmLabel="Block the account" cancelLabel="Go back">
                    Block
                  </ConfirmButton>
                ) : (
                  <ConfirmButton action={switchUser.bind(null, user.id, true)}>Unblock</ConfirmButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/admin/users", query, { page })} />
    </>
  );
}
