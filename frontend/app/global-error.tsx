"use client";

import "./globals.css";

/** The last safety net, for when even the page frame can not load */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body className="grid min-h-dvh place-items-center p-6 text-center">
        <title>Pet Bazaar did not load</title>
        <main>
          <h1 className="page-title">Pet Bazaar did not load</h1>
          <p className="mt-2">Our server did not answer. Wait a moment and try again.</p>
          <button type="button" onClick={reset} className="mt-6 min-h-11 rounded-control bg-navy px-5 font-semibold text-white">
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
