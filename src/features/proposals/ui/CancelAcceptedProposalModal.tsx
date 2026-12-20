'use client';

import { useLingui } from '@lingui/react';
import { useCancelAcceptedProposal } from '@/entities/proposal/hooks/useCancelAcceptedProposal';
import { ConfirmDialog } from '@/ui-v2';

interface CancelAcceptedProposalModalProps {
  requestId: string;
  proposalId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const CancelAcceptedProposalModal = ({
  requestId,
  proposalId,
  open,
  onOpenChange,
  onSuccess,
}: CancelAcceptedProposalModalProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  const { mutateAsync } = useCancelAcceptedProposal(requestId, {
    meta: {
      successMessage: t('proposal.cancelAccepted.success'),
      errorMessage: t('proposal.cancelAccepted.error'),
    },
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('proposal.cancelAccepted.confirmTitle')}
      description={
        <>
          <p>{t('proposal.cancelAccepted.confirmDescription_1')}</p>
          <p>{t('proposal.cancelAccepted.confirmDescription_2')}</p>
        </>
      }
      cancelLabel={t('proposal.reject.cancel')}
      confirmLabel={t('proposal.cancelAccepted.submit')}
      variant="danger"
      onConfirm={async () => {
        await mutateAsync(proposalId);
        onSuccess?.();
      }}
    />
  );
};
