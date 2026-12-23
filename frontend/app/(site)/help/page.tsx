import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { getSpecies } from "@/lib/catalog";
import { MAX_AUCTION_HOURS, MAX_BID_EDITS, MIN_BID_STEP, MIN_START_PRICE, PET_PAY_HOURS } from "@/lib/constants";
import { plural, taka } from "@/lib/format";

export const metadata: Metadata = {
  title: "Help",
  description: "How to buy or adopt a pet, bid in an auction, book a vet and pay on Pet Bazaar.",
};

const sections = [
  { id: "buying", title: "Buying and adopting" },
  { id: "auctions", title: "Auctions" },
  { id: "rules", title: "Age and vaccine rules" },
  { id: "paying", title: "Paying and delivery" },
  { id: "vets", title: "Booking a vet" },
  { id: "selling", title: "Selling and giving away" },
];

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-40 border-t border-line pt-8 first:border-t-0 first:pt-0">
      <h2 className="section-title">{sections.find((section) => section.id === id)?.title}</h2>
      <div className="mt-4 space-y-5">{children}</div>
    </section>
  );
}

function Question({ q, children }: { q: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-lg font-bold">{q}</h3>
      <div className="mt-1 max-w-[68ch] text-[17px] leading-relaxed">{children}</div>
    </div>
  );
}

export default async function HelpPage() {
  const species = await getSpecies().catch(() => []);

  return (
    <div className="shell pt-8">
      <h1 className="page-title">Help</h1>
      <div className="mt-8 grid gap-x-14 gap-y-8 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label="On this page">
          <ul className="lg:sticky lg:top-24">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="flex min-h-10 items-center rounded-control px-3 text-ink hover:bg-wash max-lg:px-0">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-10">
          <Section id="buying">
            <Question q="How do I buy a pet?">
              Open the pet and press Ask to buy. You write a short message and pay nothing yet. If the owner says yes, the pet is kept for you for {PET_PAY_HOURS} hours. Pay in that time and you both see each other&apos;s phone number.
            </Question>
            <Question q="How is adopting different?">
              It is free. The owner reads your message and chooses the home, so tell them where you live and who takes care of the pet. <Link href="/pets?for=adopt" className="text-link">See pets to adopt</Link>
            </Question>
            <Question q="What if the owner says no or does not answer?">
              You get a notification when they answer. You can take your request back any time in <Link href="/account/requests" className="text-link">Pet requests</Link> and ask for another pet.
            </Question>
            <Question q="Should I meet the pet first?">Yes. Meet in a public place or at the owner&apos;s home with someone you know, look at the vaccine card, and check that the pet eats and walks well.</Question>
          </Section>

          <Section id="auctions">
            <Question q="How does bidding work?">
              Every auction starts at {taka(MIN_START_PRICE)} or more. A new bid must be at least {taka(MIN_BID_STEP)} above the highest one. After your first bid you can raise it {MAX_BID_EDITS} times, so think before you raise.
            </Question>
            <Question q="How long does it run?">
              Up to {MAX_AUCTION_HOURS} hours. The clock on the page is the real one, and the highest bid when it reaches zero wins.
            </Question>
            <Question q="I won. What now?">
              The pet is in your <Link href="/account/orders" className="text-link">orders</Link>. Pay within {PET_PAY_HOURS} hours, or the pet goes back to the seller.
            </Question>
            <Question q="Can I bid on my own pet?">No, the site does not let a seller bid on their own auction.</Question>
          </Section>

          <Section id="rules">
            <Question q="Which pets can be listed?">
              A baby animal has to stay with its mother long enough. These are the lowest ages, and the site refuses a listing that breaks them.
              {species.length > 0 && (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full max-w-xl text-left text-base">
                    <thead>
                      <tr className="border-b border-line text-muted">
                        <th className="py-2 pr-4 font-semibold">Animal</th>
                        <th className="py-2 pr-4 font-semibold">Lowest age</th>
                        <th className="py-2 font-semibold">Vaccine</th>
                      </tr>
                    </thead>
                    <tbody>
                      {species.map((kind) => (
                        <tr key={kind.id} className="border-b border-line">
                          <td className="py-2 pr-4 font-semibold text-ink">{kind.name}</td>
                          <td className="py-2 pr-4">{kind.min_age_weeks ? plural(kind.min_age_weeks, "week") : "Any age"}</td>
                          <td className="py-2">{kind.vaccination_required ? "Must have" : "Not a must"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Question>
            <Question q="Who checks the listings?">Our admin looks at every pet, seller, vet and auction before it goes live. If a listing looks wrong to you, do not send money and tell us.</Question>
          </Section>

          <Section id="paying">
            <Question q="How can I pay?">
              Products: cash on delivery or online. Pets: online or cash when you meet, but always within {PET_PAY_HOURS} hours. On this site the online payment is a demo, so no real money moves.
            </Question>
            <Question q="Where do you send my order?">We call your phone number to take the address, so keep the number right in <Link href="/account/settings" className="text-link">your settings</Link>.</Question>
            <Question q="Can I cancel?">Yes, as long as you have not paid. Open the order and press Cancel order.</Question>
          </Section>

          <Section id="vets">
            <Question q="How do I book?">Choose a vet, a day and a free time. The vet confirms it and you see that in <Link href="/account/bookings" className="text-link">Vet bookings</Link>. You pay the fee to the vet, not to us.</Question>
            <Question q="How does the video call work?">The call button shows in your booking 10 minutes before the time. It opens in your browser, you install nothing.</Question>
            <Question q="My pet is very sick right now">Do not wait for a booking. Take it to the nearest animal hospital, or call a vet near you from the <Link href="/vets" className="text-link">vet list</Link> page of your district.</Question>
          </Section>

          <Section id="selling">
            <Question q="Can I give my pet away?">Yes, everyone with an account can list a pet for adoption. <Link href="/account/pets/new" className="text-link">Give a pet for adoption</Link></Question>
            <Question q="How do I sell pets or products?">Apply once as a seller. After we approve you, pets go live after a check and products go live at once. <Link href="/apply/seller" className="text-link">Become a seller</Link></Question>
          </Section>
        </div>
      </div>
    </div>
  );
}
