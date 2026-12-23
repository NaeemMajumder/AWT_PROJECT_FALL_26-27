import Link from "next/link";
import { Logo } from "./logo";

const columns = [
  {
    title: "Find",
    links: [
      { href: "/pets?for=buy", label: "Pets for sale" },
      { href: "/pets?for=adopt", label: "Pets to adopt" },
      { href: "/pets?for=rescue", label: "Rescued animals" },
      { href: "/auctions", label: "Auctions" },
      { href: "/vets", label: "Vets" },
    ],
  },
  {
    title: "Shop",
    links: [
      { href: "/shop?category=food", label: "Food" },
      { href: "/shop?category=care", label: "Care and grooming" },
      { href: "/shop?category=accessories", label: "Accessories" },
      { href: "/shop?category=toys", label: "Toys" },
      { href: "/shop?category=medicine", label: "Medicine" },
    ],
  },
  {
    title: "Sell and work with us",
    links: [
      { href: "/account/pets/new", label: "Give a pet for adoption" },
      { href: "/apply/seller", label: "Become a seller" },
      { href: "/apply/vet", label: "Join as a vet" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/help#buying", label: "Buying a pet" },
      { href: "/help#auctions", label: "How auctions work" },
      { href: "/help#rules", label: "Age and vaccine rules" },
      { href: "/help#paying", label: "Paying" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-wash max-md:pb-20">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-9 py-12 md:grid-cols-4 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="col-span-full lg:col-span-1">
          <Logo className="block h-11" />
          <p className="mt-4 max-w-72 text-[15px]">A pet market for Bangladesh. We check every pet, seller and vet before you see them here.</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="font-bold">{column.title}</h2>
            <ul className="mt-3 space-y-0.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="inline-block py-1 text-[15px] text-body hover:text-navy hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="shell py-5 text-sm text-muted">
          Pet Bazaar, 2026. A course project by Naeem Majumder and Farzana Islam Upoma, AIUB. Online payments on this site are simulated.
        </p>
      </div>
    </footer>
  );
}
