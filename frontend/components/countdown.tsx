"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";

interface Props {
  to: string;
  /** Shown when the time is over */
  over?: string;
  size?: "sm" | "lg";
  onOver?: () => void;
  className?: string;
}

/** Counts down in whole seconds. The first number comes after the page loads so server and browser never disagree. */
export function Countdown({ to, over = "Time is over", size = "sm", onOver, className }: Props) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const end = new Date(to).getTime();
    let done = false;
    const tick = () => {
      const seconds = Math.max(0, Math.floor((end - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0 && !done) {
        done = true;
        onOver?.();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
    // onOver only matters at the moment the time ends
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to]);

  if (left === 0) return <span className={className}>{over}</span>;

  const days = left === null ? 0 : Math.floor(left / 86400);
  const parts = left === null ? ["--", "--", "--"] : [Math.floor((left % 86400) / 3600), Math.floor((left % 3600) / 60), left % 60].map((n) => String(n).padStart(2, "0"));
  const words = ["hours", "minutes", "seconds"];

  if (size === "sm") {
    return (
      <span className={clsx("tabular-nums", className)} role="timer">
        {days > 0 && `${days}d `}
        {parts.join(":")}
      </span>
    );
  }

  return (
    <div role="timer" aria-live="off" className={clsx("flex gap-2.5", className)}>
      {(days > 0 ? [[String(days), "days"], ...parts.map((p, i) => [p, words[i]])] : parts.map((p, i) => [p, words[i]])).map(([value, word]) => (
        <div key={word} className="text-center">
          <div className="flex min-w-14 justify-center overflow-hidden rounded-control bg-navy-deep px-2 py-1.5 text-3xl font-bold tabular-nums text-sun">
            {value.split("").map((digit, index) => (
              <span key={`${index}-${digit}`} className="roll inline-block w-[0.62em] text-center">
                {digit}
              </span>
            ))}
          </div>
          <div className="mt-1 text-sm font-normal text-[#c9d5f0]">{word}</div>
        </div>
      ))}
    </div>
  );
}
