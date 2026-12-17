'use client';

import { useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';

/** Сторінка + пошук з debounce; початковий запит береться з `?q=` (посилання з інших розділів). */
export function usePagedSearch() {
  const initial = useSearchParams().get('q') ?? '';
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState(initial);
  const [q, setQ] = useState(initial.trim());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const changeSearch = (value: string) => {
    setSearchInput(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setQ(value.trim());
      setPage(1);
    }, 300);
  };

  return { page, setPage, searchInput, changeSearch, q };
}
