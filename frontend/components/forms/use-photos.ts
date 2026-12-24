import { useEffect, useRef, useState } from "react";
import { MAX_PHOTOS } from "@/lib/constants";
import { shrinkPhoto } from "@/lib/image";

/** The whole form goes to the server in one piece of at most 4 MB, so six photos have to share it */
const EACH = 600 * 1024;

export interface Picked {
  key: string;
  /** A photo that is saved already */
  path?: string;
  /** A photo that was chosen now, with an address to show it */
  file?: File;
  preview?: string;
}

/** The photos of a listing: the saved ones and the new ones, in the order people will see them */
export function usePhotos(saved: string[] = []) {
  const [list, setList] = useState<Picked[]>(() => saved.map((path) => ({ key: path, path })));
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const previews = useRef(new Set<string>());

  useEffect(() => {
    const made = previews.current;
    return () => made.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  async function add(files: File[]) {
    if (!files.length) return;
    const room = MAX_PHOTOS - list.length;
    const problems: string[] = [];
    if (files.length > room) problems.push(`You can add up to ${MAX_PHOTOS} photos, so we took the first ones.`);
    setError(undefined);
    setLoading(true);
    for (const file of files.slice(0, room)) {
      try {
        const small = await shrinkPhoto(file, EACH);
        const preview = URL.createObjectURL(small);
        previews.current.add(preview);
        setList((now) => [...now, { key: preview, file: small, preview }]);
      } catch (failure) {
        problems.push(failure instanceof Error ? failure.message : "One of the photos did not work. Choose another one.");
      }
    }
    setLoading(false);
    setError(problems.length ? [...new Set(problems)].join(" ") : undefined);
  }

  function remove(key: string) {
    setList((now) => now.filter((item) => item.key !== key));
    setError(undefined);
  }

  function makeMain(key: string) {
    setList((now) => [...now.filter((item) => item.key === key), ...now.filter((item) => item.key !== key)]);
  }

  return {
    loading,
    setError,
    files: list.flatMap((item) => item.file ?? []),
    /** What the API needs: saved paths, and "new" where a new file goes */
    order: list.map((item) => item.path ?? "new"),
    changed: list.length !== saved.length || list.some((item, index) => item.path !== saved[index]),
    picker: { list, loading, error, add, remove, makeMain },
  };
}
