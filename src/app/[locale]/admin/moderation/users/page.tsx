import { Suspense } from 'react';
import { ModerationUsers } from '@/widgets/admin/ModerationUsers';

export default function Page() {
  // useSearchParams (?q= з посилань інших розділів) потребує Suspense
  return (
    <Suspense>
      <ModerationUsers />
    </Suspense>
  );
}
