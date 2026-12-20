'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { useLingui } from '@lingui/react';

import { cn } from '@/lib/utils';

interface RequestGalleryProps {
  images: string[];
  alt: string;
  /** Відкрити лайтбокс з фото за індексом. */
  onOpen: (index: number) => void;
}

/** Головне фото запиту + стрічка мініатюр, якщо фото кілька. */
export function RequestGallery({ images, alt, onOpen }: RequestGalleryProps) {
  const { i18n } = useLingui();
  const t = (id: string, values?: Record<string, string | number>) => i18n._(id, values);
  const [active, setActive] = useState(0);

  if (images.length === 0) return null;
  const current = Math.min(active, images.length - 1);
  const many = images.length > 1;
  const go = (delta: number) => setActive((current + delta + images.length) % images.length);

  return (
    <div className="space-y-3">
      <div className="group relative overflow-hidden rounded-v2-xl bg-v2-surface-subtle">
        <button
          type="button"
          onClick={() => onOpen(current)}
          className="relative block aspect-[4/3] w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-v2-primary sm:aspect-[16/9]"
          aria-label={t('request.gallery.open', { index: current + 1, count: images.length })}
        >
          <Image
            src={images[current]}
            alt={`${alt} ${current + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-contain"
          />
        </button>

        <span className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-v2-pill bg-black/60 px-2.5 py-1 text-xs font-[550] text-white">
          <Expand className="size-3.5" />
          {many ? `${current + 1} / ${images.length}` : t('request.gallery.zoom')}
        </span>

        {many && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={t('request.gallery.prev')}
              className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-v2-ink shadow-v2-popover transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={t('request.gallery.next')}
              className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-v2-ink shadow-v2-popover transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {many && (
        <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
          {images.map((image, index) => (
            <button
              key={image + index}
              type="button"
              onClick={() => setActive(index)}
              aria-label={t('request.gallery.show', { index: index + 1 })}
              aria-current={index === current}
              className={cn(
                'relative size-16 shrink-0 snap-start overflow-hidden rounded-v2-lg border-2 transition-colors sm:size-20',
                index === current
                  ? 'border-v2-primary'
                  : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <Image src={image} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
