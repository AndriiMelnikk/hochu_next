'use client';

import { useLingui } from '@lingui/react';
import { Container, Heading, PageHeader } from '@/ui-v2';

export default function TermsContent() {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  const sections = [
    {
      title: t('terms.sections.1.title'),
      content: [
        t('terms.sections.1.item1'),
        t('terms.sections.1.item2'),
        t('terms.sections.1.item3'),
      ],
    },
    {
      title: t('terms.sections.2.title'),
      content: [
        t('terms.sections.2.item1'),
        t('terms.sections.2.item2'),
        t('terms.sections.2.item3'),
        t('terms.sections.2.item4'),
      ],
    },
    {
      title: t('terms.sections.3.title'),
      content: [
        t('terms.sections.3.item1'),
        t('terms.sections.3.item2'),
        t('terms.sections.3.item3'),
        t('terms.sections.3.item4'),
      ],
    },
    {
      title: t('terms.sections.4.title'),
      content: [
        t('terms.sections.4.item1'),
        t('terms.sections.4.item2'),
        t('terms.sections.4.item3'),
        t('terms.sections.4.item4'),
      ],
    },
    {
      title: t('terms.sections.5.title'),
      content: [
        t('terms.sections.5.item1'),
        t('terms.sections.5.item2'),
        t('terms.sections.5.item3'),
        t('terms.sections.5.item4'),
      ],
    },
    {
      title: t('terms.sections.6.title'),
      content: [
        t('terms.sections.6.item1'),
        t('terms.sections.6.item2'),
        t('terms.sections.6.item3'),
        t('terms.sections.6.item4'),
      ],
    },
    {
      title: t('terms.sections.7.title'),
      content: [
        t('terms.sections.7.item1'),
        t('terms.sections.7.item2'),
        t('terms.sections.7.item3'),
        t('terms.sections.7.item4'),
      ],
    },
    {
      title: t('terms.sections.8.title'),
      content: [
        t('terms.sections.8.item1'),
        t('terms.sections.8.item2'),
        t('terms.sections.8.item3'),
        t('terms.sections.8.item4'),
      ],
    },
    {
      title: t('terms.sections.9.title'),
      content: [
        t('terms.sections.9.item1'),
        t('terms.sections.9.item2'),
        t('terms.sections.9.item3'),
        t('terms.sections.9.item4'),
      ],
    },
    {
      title: t('terms.sections.10.title'),
      content: [
        t('terms.sections.10.item1'),
        t('terms.sections.10.item2'),
        t('terms.sections.10.item3'),
      ],
    },
  ];

  return (
    <Container size="md">
      <PageHeader title={t('terms.hero.title')} subtitle={t('terms.hero.lastUpdated')} />

      <p className="mb-6 text-lg text-v2-muted">{t('terms.intro')}</p>

      <div className="space-y-4 md:space-y-6">
        {sections.map((section, index) => (
          <section
            key={index}
            className="rounded-v2-xl border border-v2-border bg-v2-surface p-5 md:p-8"
          >
            <Heading level="h3" as="h2" className="mb-4">
              {section.title}
            </Heading>
            <ul className="space-y-3">
              {section.content.map((item, itemIndex) => (
                <li key={itemIndex} className="flex leading-relaxed text-v2-muted">
                  <span aria-hidden className="mr-3 shrink-0 text-v2-primary">
                    •
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-6 rounded-v2-xl border border-v2-border bg-v2-surface-subtle p-5 md:mt-8 md:p-8">
        <h2 className="mb-3 text-xl font-semibold">{t('terms.important.title')}</h2>
        <p className="leading-relaxed text-v2-muted">{t('terms.important.text')}</p>
      </div>
    </Container>
  );
}
