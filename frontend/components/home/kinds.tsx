import Link from "next/link";
import { KindIcon } from "@/components/photo";
import { many, plural } from "@/lib/format";

export function Kinds({ kinds }: { kinds: { name: string; count: number }[] }) {
  return (
    <section aria-label="Browse by kind" className="shell mt-8">
      <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:auto-cols-fr md:grid-flow-col md:px-0">
        {kinds.map((kind) => (
          <li key={kind.name} className="shrink-0">
            <Link
              href={`/pets?species=${kind.name.toLowerCase()}`}
              className="flex h-full min-w-36 items-center gap-3 rounded-control border border-line px-4 py-3 transition-colors hover:border-navy hover:bg-navy-soft"
            >
              <KindIcon kind={kind.name} className="size-8 text-navy" />
              <span>
                <span className="block font-bold capitalize leading-tight text-ink">{many(kind.name)}</span>
                <span className="block text-sm text-muted">{kind.count ? plural(kind.count, "listing") : "None now"}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
