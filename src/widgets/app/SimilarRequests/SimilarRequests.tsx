import { requestService, RequestStatus, type IRequest } from '@/entities/request';
import { RequestCard } from '@/features/requests';
import type { Locale } from '@/locales/config';
import { Container, Heading } from '@/ui-v2';

const LIMIT = 4;

type SimilarRequestsProps = {
  request: IRequest;
  locale: Locale;
};

const COPY = {
  uk: {
    title: 'Схожі активні запити',
  },
  en: {
    title: 'Similar active requests',
  },
} as const;

/**
 * Серверний блок перелінковки: активні запити з тієї ж категорії.
 * Для виконаних запитів (архів) — головний спосіб повести користувача далі.
 */
export async function SimilarRequests({ request, locale }: SimilarRequestsProps) {
  let similar: IRequest[] = [];
  try {
    const response = await requestService.get({
      status: RequestStatus.ACTIVE,
      category: request.category.id,
      pageSize: LIMIT + 1,
    });
    similar = response.results.filter((item) => item._id !== request._id).slice(0, LIMIT);
  } catch (error) {
    console.error('Failed to fetch similar requests:', error);
  }

  const copy = COPY[locale];
  // Повідомлення про виконаний запит — у банері статусу вгорі сторінки
  if (similar.length === 0) return null;

  return (
    <Container id="similar-requests" className="ui-v2 mt-12 scroll-mt-24">
      <Heading level="h3" as="h2" className="mb-6">
        {copy.title}
      </Heading>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {similar.map((item) => (
          <RequestCard key={item._id} request={item} categoryName={item.category?.name} />
        ))}
      </div>
    </Container>
  );
}
