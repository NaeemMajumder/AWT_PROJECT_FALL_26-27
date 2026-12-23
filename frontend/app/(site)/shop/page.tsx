import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";
import { ProductCard } from "@/components/cards/product-card";
import { ShopFilterFields } from "@/components/shop/shop-filter-fields";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { FilterChips } from "@/components/ui/filter-chips";
import { FilterPanel, FilterTabs, SortSelect } from "@/components/ui/filters";
import { Pagination } from "@/components/ui/pagination";
import { getProducts, getSellerReviews, one, paginate, withQuery } from "@/lib/catalog";
import { chipsFor } from "@/lib/chips";
import { categoryLabel, PRODUCT_CATEGORIES } from "@/lib/constants";
import { many, plural } from "@/lib/format";
import { filterProducts, SHOP_KEYS, SHOP_SORTS, shopFacets, type ShopFilters } from "@/lib/shop-filters";

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  const category = one(await searchParams, "category");
  return { title: category ? categoryLabel(category) : "Food and supplies" };
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const query = await searchParams;
  const filters = Object.fromEntries(SHOP_KEYS.map((key) => [key, one(query, key)])) as ShopFilters;
  const products = await getProducts();
  const sellers = [...new Set(products.map((product) => product.seller_id))];
  const ratings = Object.fromEntries(await Promise.all(sellers.map(async (id) => [id, (await getSellerReviews(id)).average_rating] as const)));

  const found = filterProducts(products, filters, ratings);
  const facets = shopFacets(products, filters, ratings);
  const list = paginate(found, one(query, "page"));

  const active = chipsFor("/shop", query);
  active.text("q", (value) => `“${value}”`);
  active.list("for", facets.for, (name) => `For ${many(name)}`);
  active.price();
  active.text("rating", (value) => `Seller ${value} and up`);
  active.text("stock", () => "In stock");
  const { chips } = active;
  const clear = withQuery("/shop", {}, { category: filters.category || null, sort: filters.sort || null });

  return (
    <div className="shell pt-6">
      <h1 className="page-title">{filters.category ? categoryLabel(filters.category) : "Food and supplies"}</h1>
      <div className="mt-4">
        <FilterTabs name="category" label="Category" options={[{ value: "", label: "All" }, ...PRODUCT_CATEGORIES]} />
      </div>

      <div className="mt-6 grid gap-x-10 gap-y-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside aria-label="Filters">
          <FilterPanel active={chips.length} total={found.length} noun={found.length === 1 ? "product" : "products"} clear={clear} beside={<SortSelect options={SHOP_SORTS} />}>
            <ShopFilterFields facets={facets} />
          </FilterPanel>
        </aside>
        <section aria-label="Results">
          <h2 className="sr-only">Results</h2>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite">
              {list.total === 0 ? "Nothing found" : list.pages > 1 ? `${list.from} to ${list.to} of ${plural(list.total, "product")}` : plural(list.total, "product")}
            </p>
            <div className="max-lg:hidden">
              <SortSelect options={SHOP_SORTS} />
            </div>
          </div>
          {chips.length > 0 && (
            <div className="mb-6">
              <FilterChips chips={chips} clear={clear} />
            </div>
          )}
          {list.items.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
              {list.items.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 4} />
              ))}
            </div>
          ) : (
            <Empty
              icon={ShoppingBag}
              title={products.length ? "No products match all of these" : "The shop is empty right now"}
              action={
                <>
                  {chips.length > 0 && <ButtonLink href={chips[chips.length - 1].href}>Remove “{chips[chips.length - 1].label.replace(/[“”]/g, "")}”</ButtonLink>}
                  <ButtonLink href="/shop" look="outline">
                    See everything
                  </ButtonLink>
                </>
              }
            >
              {products.length ? "Take one filter away, or try a shorter word." : "Sellers add new products every week."}
            </Empty>
          )}
          <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/shop", query, { page })} />
        </section>
      </div>
    </div>
  );
}
