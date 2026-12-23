import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, HeartHandshake, Stethoscope, Store, type LucideIcon } from "lucide-react";

export const metadata: Metadata = { title: "Work with us" };

const ways: { href: string; icon: LucideIcon; title: string; note: string }[] = [
  { href: "/apply/seller", icon: Store, title: "Become a seller", note: "Sell pets and supplies, start auctions" },
  { href: "/apply/vet", icon: Stethoscope, title: "Join as a vet", note: "Take bookings online or at your chamber" },
  { href: "/account/pets/new", icon: HeartHandshake, title: "Give a pet for adoption", note: "No application needed" },
];

export default function ApplyPage() {
  return (
    <div className="shell pt-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="page-title">What do you want to do?</h1>
        <ul className="mt-6 space-y-3">
          {ways.map(({ href, icon: Icon, title, note }) => (
            <li key={href}>
              <Link href={href} className="flex items-center gap-5 rounded-panel border border-line p-5 hover:border-navy hover:bg-navy-soft">
                <Icon className="size-8 shrink-0 text-navy" strokeWidth={1.6} aria-hidden />
                <span className="flex-1">
                  <span className="block text-lg font-bold text-ink">{title}</span>
                  <span className="block">{note}</span>
                </span>
                <ChevronRight className="size-5 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
