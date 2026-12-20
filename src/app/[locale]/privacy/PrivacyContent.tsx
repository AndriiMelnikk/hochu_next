'use client';

import { Shield, Lock, Eye, UserCheck, Database } from 'lucide-react';
import { useLingui } from '@lingui/react';
import { Container, Heading, PageHeader } from '@/ui-v2';

export default function PrivacyContent() {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  const principles = [
    {
      icon: Shield,
      title: t('privacy.principles.protection.title'),
      description: t('privacy.principles.protection.desc'),
    },
    {
      icon: Lock,
      title: t('privacy.principles.privacy.title'),
      description: t('privacy.principles.privacy.desc'),
    },
    {
      icon: Eye,
      title: t('privacy.principles.transparency.title'),
      description: t('privacy.principles.transparency.desc'),
    },
    {
      icon: UserCheck,
      title: t('privacy.principles.control.title'),
      description: t('privacy.principles.control.desc'),
    },
  ];

  const sections = [
    {
      title: t('privacy.section1.title'),
      content: [
        t('privacy.section1.item1'),
        t('privacy.section1.item2'),
        t('privacy.section1.item3'),
        t('privacy.section1.item4'),
        t('privacy.section1.item5'),
      ],
    },
    {
      title: t('privacy.section2.title'),
      content: [
        t('privacy.section2.item1'),
        t('privacy.section2.item2'),
        t('privacy.section2.item3'),
        t('privacy.section2.item4'),
        t('privacy.section2.item5'),
        t('privacy.section2.item6'),
      ],
    },
    {
      title: t('privacy.section3.title'),
      content: [
        t('privacy.section3.item1'),
        t('privacy.section3.item2'),
        t('privacy.section3.item3'),
        t('privacy.section3.item4'),
        t('privacy.section3.item5'),
      ],
    },
    {
      title: t('privacy.section4.title'),
      content: [
        t('privacy.section4.item1'),
        t('privacy.section4.item2'),
        t('privacy.section4.item3'),
        t('privacy.section4.item4'),
        t('privacy.section4.item5'),
      ],
    },
    {
      title: t('privacy.section5.title'),
      content: [
        t('privacy.section5.item1'),
        t('privacy.section5.item2'),
        t('privacy.section5.item3'),
        t('privacy.section5.item4'),
        t('privacy.section5.item5'),
        t('privacy.section5.item6'),
      ],
    },
  ];

  return (
    <Container size="md">
      <PageHeader title={t('privacy.hero.title')} subtitle={t('privacy.hero.lastUpdated')} />

      <section className="mb-10 md:mb-12">
        <Heading level="h3" as="h2" className="mb-4">
          {t('privacy.principles.title')}
        </Heading>
        <div className="grid gap-4 sm:grid-cols-2">
          {principles.map((principle, index) => {
            const Icon = principle.icon;
            return (
              <div key={index} className="rounded-v2-xl border border-v2-border bg-v2-surface p-5">
                <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-v2-hover">
                  <Icon className="size-5 text-v2-primary" aria-hidden />
                </div>
                <h3 className="mb-1 text-base font-semibold">{principle.title}</h3>
                <p className="text-sm text-v2-muted">{principle.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <p className="mb-6 text-lg text-v2-muted">{t('privacy.intro')}</p>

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

      <div className="mt-6 rounded-v2-xl border border-v2-border bg-v2-info-bg p-5 md:mt-8 md:p-8">
        <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold">
          <Database className="size-5 text-v2-primary" aria-hidden />
          {t('privacy.contact.title')}
        </h2>
        <p className="mb-3 leading-relaxed text-v2-muted">{t('privacy.contact.desc')}</p>
        <p
          className="font-medium text-v2-ink"
          dangerouslySetInnerHTML={{ __html: t('privacy.contact.info') }}
        />
      </div>
    </Container>
  );
}
