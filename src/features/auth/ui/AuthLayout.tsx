import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';
import Link from '@/shared/ui/link';
import { Container, Heading } from '@/ui-v2';

export interface AuthAsideItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

interface AuthLayoutProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Над заголовком: «Назад» тощо */
  back?: ReactNode;
  /** Посилання під формою («Немає акаунта? Зареєструватися») */
  footer?: ReactNode;
  /** Синя панель з перевагами — лише на lg+, на мобільному це був би зайвий скрол під формою */
  aside?: { title: string; subtitle?: string; items: AuthAsideItem[] };
  children: ReactNode;
}

/**
 * Спільний макет сторінок входу, реєстрації та відновлення пароля.
 * Мобільний: форма на всю ширину без картки й тіні. Десктоп: картка з панеллю переваг.
 */
export function AuthLayout({ title, subtitle, back, footer, aside, children }: AuthLayoutProps) {
  return (
    <Container size="md">
      <div
        className={cn(
          'lg:overflow-hidden lg:rounded-v2-2xl lg:border lg:border-v2-border lg:bg-v2-surface lg:shadow-v2-float',
          aside ? 'lg:grid lg:grid-cols-2' : 'lg:mx-auto lg:max-w-md',
        )}
      >
        <div className="mx-auto w-full max-w-md lg:max-w-none lg:p-10">
          {back && <div className="mb-4">{back}</div>}
          <header className="mb-6">
            <Heading level="title" as="h1">
              {title}
            </Heading>
            {subtitle && <p className="mt-2 text-v2-muted">{subtitle}</p>}
          </header>

          {children}

          {footer && <div className="mt-6 space-y-3 text-center text-sm">{footer}</div>}
        </div>

        {aside && (
          <aside className="hidden flex-col justify-center bg-v2-primary p-10 text-white lg:flex">
            <h2 className="text-2xl font-[550] leading-8">{aside.title}</h2>
            {aside.subtitle && <p className="mt-2 text-white/90">{aside.subtitle}</p>}
            <ul className="mt-8 space-y-5">
              {aside.items.map(({ icon: Icon, title: itemTitle, description }) => (
                <li key={itemTitle} className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold">{itemTitle}</h3>
                    <p className="text-sm text-white/80">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </Container>
  );
}

/** Рядок під формою: «Немає акаунта? Зареєструватися» — однаковий стиль на всіх auth-сторінках. */
export function AuthFooterLink({
  prompt,
  href,
  children,
}: {
  prompt?: ReactNode;
  href: string;
  children: ReactNode;
}) {
  return (
    <p>
      {prompt && <span className="text-v2-muted">{prompt} </span>}
      <Link
        href={href}
        className="font-semibold text-v2-primary underline-offset-4 hover:underline"
      >
        {children}
      </Link>
    </p>
  );
}
