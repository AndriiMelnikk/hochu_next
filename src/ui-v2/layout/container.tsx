import * as React from 'react';

import { cn } from '@/lib/utils';

const CONTAINER_SIZE = {
  /** Форми, вузькі сторінки (створення запиту, auth) */
  sm: 'max-w-2xl',
  /** Текстові сторінки: блог-стаття, правила, підтримка */
  md: 'max-w-4xl',
  /** Каталоги, списки, деталі — за замовчуванням */
  lg: 'max-w-[1240px]',
} as const;

/**
 * Центрований контейнер сторінки, відступи 16/24px. Ширину задає лише `size` —
 * не перевизначати `max-w-*` через className, щоб сторінки лишались однаковими.
 */
export function Container({
  className,
  size = 'lg',
  as: Comp = 'div',
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  size?: keyof typeof CONTAINER_SIZE;
  as?: 'div' | 'section' | 'header';
}) {
  return (
    <Comp
      className={cn('mx-auto w-full px-4 md:px-6', CONTAINER_SIZE[size], className)}
      {...props}
    />
  );
}

/** Вертикальна секція сторінки; `tone="subtle"` — сірий фон. */
export function Section({
  className,
  tone,
  ...props
}: React.HTMLAttributes<HTMLElement> & { tone?: 'subtle' }) {
  return (
    <section
      className={cn('ui-v2 py-12 md:py-16', tone === 'subtle' && 'bg-v2-surface-subtle', className)}
      {...props}
    />
  );
}
