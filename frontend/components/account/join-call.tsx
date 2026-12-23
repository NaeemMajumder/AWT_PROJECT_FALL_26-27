"use client";

import { Video } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getCallLink } from "@/lib/actions/bookings";
import { clock } from "@/lib/format";

interface Props {
  id: string;
  /** 2026-12-24 and 14:30:00, both in Dhaka time */
  date: string;
  start: string;
  end: string;
}

/** The call opens 10 minutes before the start. Before that the button says when, instead of failing. */
export function JoinCall({ id, date, start, end }: Props) {
  const [now, setNow] = useState<number | null>(null);
  const [busy, begin] = useTransition();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  if (now === null) return null;
  const opens = new Date(`${date}T${start}+06:00`).getTime() - 10 * 60000;
  const closes = new Date(`${date}T${end}+06:00`).getTime();

  if (now > closes) return <p className="text-[15px] text-muted">The call time is over</p>;
  if (now < opens) return <p className="text-[15px] text-muted">The call button shows here 10 minutes before {clock(start)}</p>;

  function join() {
    // Opened first, because browsers block a window that opens after waiting
    const page = window.open("about:blank", "_blank");
    begin(async () => {
      const result = await getCallLink(id);
      if (result.ok && page) {
        page.opener = null;
        page.location.href = result.data;
      } else if (result.ok) {
        window.location.href = result.data;
      } else {
        page?.close();
        toast.error(result.error);
      }
    });
  }

  return (
    <Button look="sun" busy={busy} busyText="Opening" onClick={join}>
      <Video className="size-5" aria-hidden />
      Join the call
    </Button>
  );
}
