"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { readNotification } from "@/lib/actions/profile";

/** Opening a notification also marks it as read */
export function ReadLink({ id, href, children }: { id: string; href: string; children: ReactNode }) {
  return (
    <>
      <Link href={href} className="text-link" onClick={() => void readNotification(id)}>
        {children}
      </Link>
      <button type="button" className="font-semibold text-body hover:text-navy hover:underline" onClick={() => void readNotification(id)}>
        Mark as read
      </button>
    </>
  );
}
