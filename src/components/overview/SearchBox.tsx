"use client";
import { useEffect, useRef } from "react";

export default function SearchBox({ defaultValue }: { defaultValue?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <form action="/search" role="search">
      <input ref={ref} className="search" type="search" name="q" aria-label="Search everything" placeholder="Search customers, jobs, serial numbers... (Ctrl K)" defaultValue={defaultValue} />
    </form>
  );
}
