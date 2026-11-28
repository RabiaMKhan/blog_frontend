"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

const inputClass =
  "w-full rounded-full border border-field-border bg-field/90 py-3 pl-11 pr-24 text-sm text-light outline-none transition placeholder:text-light/50 hover:border-light/40 focus:border-light/70";

// Searches post titles. Keeps the tag filter, starts again from page 1.
export default function SearchBar() {
  const searchParams = useSearchParams();
  const current = searchParams.get("search") ?? "";
  const [value, setValue] = useState(current);
  const router = useRouter();

  // the URL changed (back button, a tag link...) - show its search term
  const [lastCurrent, setLastCurrent] = useState(current);
  if (current !== lastCurrent) {
    setLastCurrent(current);
    setValue(current);
  }

  const go = (search: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (search) params.set("search", search);
    else params.delete("search");
    const query = params.toString();
    router.push(query ? `/?${query}` : "/");
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    go(value.trim().slice(0, 100));
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full max-w-xl">
      <Search
        size={18}
        aria-hidden
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-light/60"
      />
      <input
        type="search"
        name="search"
        aria-label="Search posts by title"
        placeholder="Search posts by title"
        value={value}
        maxLength={100}
        onChange={(e) => setValue(e.target.value)}
        className={`${inputClass} [&::-webkit-search-cancel-button]:hidden`}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setValue("");
            if (current) go("");
          }}
          className="absolute right-20 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-light/60 transition hover:text-light"
        >
          <X size={16} />
        </button>
      )}
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-primary px-4 py-2 text-xs font-medium text-light transition hover:bg-primary/85"
      >
        Search
      </button>
    </form>
  );
}

// Shown while the search params load; looks the same so nothing jumps
export function SearchBarFallback() {
  return (
    <div className="relative w-full max-w-xl" aria-hidden>
      <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-light/60" />
      <div className={`${inputClass} text-light/50`}>Search posts by title</div>
    </div>
  );
}
