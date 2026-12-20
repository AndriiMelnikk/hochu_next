import { JsonLd } from '@/shared/seo/JsonLd';
import { getFaqPageJsonLd, type FaqJsonLdItem } from '@/shared/seo/schemas';
import { Container, Heading, PageHeader } from '@/ui-v2';

export type SeoTextBlock = {
  title: string;
  /** Заголовок сторінки, якщо його немає у клієнтському контенті */
  h1?: string;
  intro?: string;
  sections: Array<{ heading: string; text: string }>;
  faqTitle?: string;
  faq?: FaqJsonLdItem[];
};

/** Серверний текстовий блок сторінки: пояснення + FAQ (з FAQPage JSON-LD). */
export function SeoTextSection({ block }: { block: SeoTextBlock }) {
  return (
    <Container as="section" size="md" className="py-12">
      {block.h1 ? (
        <PageHeader title={block.h1} subtitle={block.intro} />
      ) : (
        block.intro && <p className="mb-8 text-lg text-v2-muted">{block.intro}</p>
      )}
      <Heading level="h3" as="h2" className="mb-6">
        {block.title}
      </Heading>
      <div className="space-y-6">
        {block.sections.map((section) => (
          <div key={section.heading}>
            <h3 className="text-lg font-semibold mb-2">{section.heading}</h3>
            <p className="text-v2-muted leading-relaxed">{section.text}</p>
          </div>
        ))}
      </div>
      {block.faq && block.faq.length > 0 && (
        <>
          <JsonLd data={getFaqPageJsonLd(block.faq)} />
          <Heading level="h3" as="h2" className="mb-6 mt-12">
            {block.faqTitle}
          </Heading>
          <dl className="space-y-5">
            {block.faq.map((item) => (
              <div key={item.question}>
                <dt className="font-semibold mb-1">{item.question}</dt>
                <dd className="text-v2-muted leading-relaxed">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Container>
  );
}
