import { Suspense } from 'react';
import { ModerationProposals } from '@/widgets/admin/ModerationProposals';

export default function Page() {
  // useSearchParams (?q= з посилань інших розділів) потребує Suspense
  return (
    <Suspense>
      <ModerationProposals />
    </Suspense>
  );
}
