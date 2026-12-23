import Image from "next/image";
import { Logo } from "@/components/layout/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,46%)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <header>
          <Logo className="inline-block h-11" />
        </header>
        <main className="mx-auto w-full max-w-105 py-10 md:my-auto">{children}</main>
      </div>
      <aside aria-label="Photo" className="relative max-lg:hidden">
        <Image src="/photos/login.jpg" alt="A happy young dog looking at the camera" fill priority sizes="46vw" className="object-cover" />
      </aside>
    </div>
  );
}
