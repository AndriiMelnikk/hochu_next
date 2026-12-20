import { getLocaleFromParams, type LocaleRouteProps } from '@/locales/locale';
import { getMetadataForRoute } from '@/locales/route-metadata';
import { PAGE_COPY } from '@/locales/page-copy';
import { SeoTextSection } from '@/widgets/app/SeoTextSection';
import { Container, PageHeader } from '@/ui-v2';
import SupportContent from './SupportContent';

export async function generateMetadata({ params }: LocaleRouteProps) {
  const locale = await getLocaleFromParams(params);
  return getMetadataForRoute(locale, 'SUPPORT');
}

export default async function SupportPage({ params }: LocaleRouteProps) {
  const locale = await getLocaleFromParams(params);
  const { h1, intro, ...rest } = PAGE_COPY.support[locale];
  return (
    <>
      <Container size="md">
        <PageHeader title={h1} subtitle={intro} className="mb-0 md:mb-0" />
      </Container>
      <SeoTextSection block={rest} />
      <SupportContent />
    </>
  );
}
