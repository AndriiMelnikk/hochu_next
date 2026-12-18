'use client';

import { useState } from 'react';
import { useLingui } from '@lingui/react';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Handshake,
  Inbox,
  Search,
  Send,
  type LucideIcon,
} from 'lucide-react';

import { routes } from '@/app/router/routes';
import Link from '@/shared/ui/link';
import { Button, Container, SegmentedControl } from '@/ui-v2';

type Tab = 'buy' | 'sell';

const STEPS: Record<Tab, LucideIcon[]> = {
  buy: [FileText, Inbox, CheckCircle2],
  sell: [Search, Send, Handshake],
};

const CTA: Record<Tab, { href: string; key: string }> = {
  buy: { href: routes.CREATE, key: 'common.home.hiw.buy.1.cta' },
  sell: { href: routes.REQUEST, key: 'common.home.hiw.sell.1.cta' },
};

/** «Як це працює»: перемикач аудиторії, 3 кроки й одна дія під ними. */
const HowItWorks = () => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const [tab, setTab] = useState<Tab>('buy');

  return (
    <section className="ui-v2 py-12 md:py-20">
      <Container>
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-4xl font-[450] tracking-tight md:text-5xl">
            {t('common.home.hiw.title')}
          </h2>
          <SegmentedControl<Tab>
            value={tab}
            onValueChange={setTab}
            options={[
              { value: 'buy', label: t('common.home.hiw.tab.buy') },
              { value: 'sell', label: t('common.home.hiw.tab.sell') },
            ]}
          />
        </div>

        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {STEPS[tab].map((Icon, i) => {
            const n = i + 1;
            return (
              <li
                key={`${tab}-${n}`}
                className="relative flex flex-col rounded-v2-2xl border border-v2-border bg-v2-surface p-6 md:p-8"
              >
                <div className="mb-6 flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-v2-xl bg-v2-primary/10 text-v2-primary">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <span className="text-5xl font-[450] leading-none text-v2-border-strong tabular-nums">
                    {n}
                  </span>
                </div>
                <h3 className="mb-2 text-xl font-[550] leading-7">
                  {t(`common.home.hiw.${tab}.${n}.title`)}
                </h3>
                <p className="text-v2-muted">{t(`common.home.hiw.${tab}.${n}.desc`)}</p>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex justify-center">
          <Button asChild className="h-12 px-8 text-base">
            <Link href={CTA[tab].href}>
              {t(CTA[tab].key)}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
};

export default HowItWorks;
