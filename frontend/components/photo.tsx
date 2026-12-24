import Image from "next/image";
import clsx from "clsx";
import { Bird, Bone, Cat, Dog, Fish, PawPrint, Pill, Rabbit, ShoppingBag, Sparkles, ToyBrick, type LucideIcon } from "lucide-react";
import { photo } from "@/lib/format";

const icons: Record<string, LucideIcon> = {
  dog: Dog,
  cat: Cat,
  bird: Bird,
  fish: Fish,
  rabbit: Rabbit,
  food: Bone,
  care: Sparkles,
  accessories: ShoppingBag,
  toys: ToyBrick,
  medicine: Pill,
};

export function KindIcon({ kind, className }: { kind?: string | null; className?: string }) {
  const Icon = icons[kind?.toLowerCase() ?? ""] ?? PawPrint;
  return <Icon className={className} strokeWidth={1.6} aria-hidden />;
}

interface Props {
  path: string | null | undefined;
  alt: string;
  /** Species or product category, used for the picture when there is no photo */
  kind?: string | null;
  sizes: string;
  className?: string;
  priority?: boolean;
  zoom?: boolean;
  /** Shows the whole photo instead of filling the box */
  whole?: boolean;
}

/** Fills its box. The parent decides the shape. */
export function Photo({ path, alt, kind, sizes, className, priority, zoom, whole }: Props) {
  const src = photo(path);
  if (!src) {
    return (
      <span className={clsx("absolute inset-0 grid place-items-center bg-teal-soft text-teal", className)} role="img" aria-label={`${alt}, no photo yet`}>
        <KindIcon kind={kind} className="size-[28%] max-h-24 max-w-24" />
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={clsx(whole ? "object-contain" : "object-cover object-[50%_35%]", zoom && "transition-transform duration-500 ease-out group-hover:scale-[1.04]", className)}
    />
  );
}
