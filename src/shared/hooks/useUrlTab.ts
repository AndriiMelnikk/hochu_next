'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Активна вкладка в `?param=` — щоб її можна було відкрити посиланням і щоб після
 * переходу на іншу сторінку й «Назад» вона не скидалась.
 *
 * Без useSearchParams: той вимагає Suspense-межі і скидає сторінку в CSR. Перший рендер
 * завжди з `fallback` (як на сервері — без розбіжності гідрації), значення з URL
 * підхоплюється одразу після монтування. replaceState не плодить записів в історії,
 * а Next синхронізує його зі своїм роутером.
 */
export function useUrlTab<T extends string>(param: string, values: readonly T[], fallback: T) {
  const [tab, setTab] = useState<T>(fallback);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get(param);
    if (fromUrl && (values as readonly string[]).includes(fromUrl)) setTab(fromUrl as T);
    // values — літерал-константа виклику; читаємо URL лише при монтуванні
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [param]);

  const change = useCallback(
    (next: string) => {
      if (!(values as readonly string[]).includes(next)) return;
      setTab(next as T);
      const url = new URL(window.location.href);
      if (next === fallback) url.searchParams.delete(param);
      else url.searchParams.set(param, next);
      window.history.replaceState(window.history.state, '', url);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [param, fallback],
  );

  return [tab, change] as const;
}
