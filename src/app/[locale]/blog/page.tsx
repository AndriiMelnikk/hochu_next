import Image from 'next/image';
import { getLocaleFromParams, type LocaleRouteProps } from '@/locales/locale';
import { getMetadataForRoute } from '@/locales/route-metadata';
import { getBlogPosts } from '@/entities/blog/services/blogPosts';
import { routes } from '@/app/router/routes';
import Link from '@/shared/ui/link';
import { JsonLd } from '@/shared/seo/JsonLd';
import { getItemListJsonLd } from '@/shared/seo/schemas';
import { Card, CardBody, Container, PageHeader } from '@/ui-v2';

/** Список статей кешується на годину */
export const revalidate = 3600;

const COPY = {
  uk: {
    title: 'Блог Shukayu',
    intro:
      'Поради для покупців і продавців: як вигідно купувати через запити, складати пропозиції, що вигравають, і безпечно проводити угоди.',
    empty: 'Статей поки немає',
    readMore: 'Читати далі',
  },
  en: {
    title: 'Shukayu Blog',
    intro:
      'Tips for buyers and sellers: how to buy smarter with requests, write winning offers and close deals safely.',
    empty: 'No articles yet',
    readMore: 'Read more',
  },
} as const;

export async function generateMetadata({ params }: LocaleRouteProps) {
  const locale = await getLocaleFromParams(params);
  const metadata = getMetadataForRoute(locale, 'BLOG');
  const posts = await getBlogPosts(locale);
  // Порожній блог не індексуємо
  return posts.length > 0 ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default async function BlogListPage({ params }: LocaleRouteProps) {
  const locale = await getLocaleFromParams(params);
  const posts = await getBlogPosts(locale);
  const copy = COPY[locale];

  return (
    <Container>
      <PageHeader title={copy.title} subtitle={copy.intro} />

      {posts.length === 0 ? (
        <p className="text-v2-muted">{copy.empty}</p>
      ) : (
        <>
          <JsonLd
            data={getItemListJsonLd(
              posts.map((post) => ({
                name: post.title,
                url: `/${locale}${routes.BLOG_ID(String(post.id))}`,
              })),
            )}
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Card key={post.id} className="overflow-hidden">
                {post.image && (
                  <div className="relative aspect-[16/9] w-full">
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover"
                      sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                    />
                  </div>
                )}
                <CardBody className="p-6">
                  <p className="text-sm text-v2-muted mb-2">{post.category}</p>
                  <h2 className="mb-2 text-xl font-semibold">
                    <Link href={routes.BLOG_ID(String(post.id))} className="hover:text-v2-primary">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="text-v2-muted mb-4">{post.description}</p>
                  <Link
                    href={routes.BLOG_ID(String(post.id))}
                    className="inline-flex min-h-11 items-center text-v2-primary font-medium underline underline-offset-2"
                  >
                    {copy.readMore}
                  </Link>
                </CardBody>
              </Card>
            ))}
          </div>
        </>
      )}
    </Container>
  );
}
