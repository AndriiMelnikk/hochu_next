import { Suspense } from 'react';
import { SecurityLogs } from '@/widgets/admin/Logs';

export default function Page() {
  // Фільтри приходять у ?query з посилань інших розділів, а useSearchParams потребує Suspense
  return (
    <Suspense>
      <SecurityLogs />
    </Suspense>
  );
}
