import { useState } from "react";

/** One chosen file with its error. Spread `drop` on FileDrop and wait while `loading`. */
export function usePhoto() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  function onFile(next: File | null) {
    setFile(next);
    setError(undefined);
  }

  return { file, loading, setError, drop: { file, error, onFile, onBusy: setLoading } };
}
