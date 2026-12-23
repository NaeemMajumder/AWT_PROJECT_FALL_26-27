import Link from "next/link";
import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="Pet Bazaar home" className={className}>
      <Image src="/brand/logo-full.svg" alt="Pet Bazaar" width={1624} height={466} className="h-full w-auto" priority unoptimized />
    </Link>
  );
}
