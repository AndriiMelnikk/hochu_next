import { PageSkeleton } from '@/ui-v2';

/** Поки сервер готує сторінку (дані з API), показуємо скелетон замість порожнього екрана. */
export default function Loading() {
  return <PageSkeleton className="ui-v2" />;
}
