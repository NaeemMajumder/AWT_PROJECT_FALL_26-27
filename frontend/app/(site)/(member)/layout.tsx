import { AccountNav, type NavGroup } from "@/components/account/nav";
import { getSellerProfile, getUnreadCount, getVetProfile, requireUser } from "@/lib/session";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  const [seller, vet, unread] = await Promise.all([getSellerProfile(), getVetProfile(), getUnreadCount()]);

  const groups: NavGroup[] = [
    {
      title: "Your account",
      links: [
        { href: "/account", label: "Overview" },
        { href: "/account/notifications", label: "Notifications", count: unread },
        { href: "/account/orders", label: "Orders" },
        { href: "/account/requests", label: "Pet requests" },
        { href: "/account/bids", label: "Bids" },
        { href: "/account/bookings", label: "Vet bookings" },
        { href: "/account/pets", label: "My pet listings" },
        { href: "/account/settings", label: "Name and password" },
      ],
    },
  ];
  if (seller?.status === "approved") {
    groups.push({
      title: seller.shop_name,
      links: [
        { href: "/seller", label: "Sales overview" },
        { href: "/seller/products", label: "Products" },
        { href: "/seller/sales", label: "Sold items" },
        { href: "/seller/auctions", label: "My auctions" },
      ],
    });
  }
  if (vet?.status === "approved") {
    groups.push({
      title: "Vet work",
      links: [
        { href: "/vet", label: "Schedule" },
        { href: "/vet/settings", label: "Hours and fee" },
      ],
    });
  }

  return (
    <div className="shell grid gap-x-12 gap-y-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:pt-8">
      <AccountNav groups={groups} />
      <div className="min-h-[50vh]">{children}</div>
    </div>
  );
}
