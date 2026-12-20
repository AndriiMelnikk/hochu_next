'use client';

import { useLingui } from '@lingui/react';
import { useCompleteProposal } from '@/entities/proposal/hooks/useCompleteProposal';
import { ConfirmDialog } from '@/ui-v2';

interface CompleteProposalModalProps {
  requestId: string;
  proposalId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const CompleteProposalModal = ({
  requestId,
  proposalId,
  open,
  onOpenChange,
  onSuccess,
}: CompleteProposalModalProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  const { mutateAsync } = useCompleteProposal(requestId, {
    meta: {
      successMessage: t('proposal.complete.success'),
      errorMessage: t('proposal.complete.error'),
    },
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('proposal.complete.confirmTitle')}
      description={
        <>
          <p>{t('proposal.complete.confirmDescription_1')}</p>
          <p>{t('proposal.complete.confirmDescription_2')}</p>
        </>
      }
      cancelLabel={t('proposal.edit.cancel')}
      confirmLabel={t('proposal.complete.submit')}
      onConfirm={async () => {
        await mutateAsync(proposalId);
        onSuccess?.();
      }}
    />
  );
};
