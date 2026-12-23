import Link from "next/link";

const steps = [
  { title: "Ask for the pet", text: "Send the seller a short message. It costs nothing." },
  { title: "The seller says yes", text: "The pet is kept for you for 24 hours. Nobody else can take it." },
  { title: "Pay and meet", text: "Pay on the site, then call the seller and bring your pet home." },
];

export function Steps() {
  return (
    <section className="shell mt-16">
      <h2 className="section-title">How buying a pet works</h2>
      <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-0">
        {steps.map((step, index) => (
          <li key={step.title} className="relative flex gap-4 md:block md:pr-8">
            <div className="flex items-center max-md:flex-col">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-navy text-lg font-bold text-white">{index + 1}</span>
              {index < steps.length - 1 && <span className="bg-line max-md:w-0.5 max-md:flex-1 max-md:translate-y-3 md:ml-4 md:h-0.5 md:flex-1" aria-hidden />}
            </div>
            <div className="md:mt-4">
              <h3 className="text-lg font-bold">{step.title}</h3>
              <p className="mt-1 max-w-xs">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-7">
        <Link href="/help" className="text-link">
          Read about auctions, adoption and paying
        </Link>
      </p>
    </section>
  );
}
