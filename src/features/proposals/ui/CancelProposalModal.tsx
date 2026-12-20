'use client';

import { useLingui } from '@lingui/react';
import { useCancelProposal } from '@/entities/proposal/hooks/useCancelProposal';
import { ConfirmDialog } from '@/ui-v2';

interface CancelProposalModalProps {
  requestId: string;
  proposalId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const CancelProposalModal = ({
  requestId,
  proposalId,
  open,
  onOpenChange,
  onSuccess,
}: CancelProposalModalProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  const { mutateAsync } = useCancelProposal(requestId, {
    meta: {
      successMessage: t('proposal.cancel.success'),
      errorMessage: t('proposal.cancel.error'),
    },
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('proposal.cancel.confirmTitle')}
      description={t('proposal.cancel.confirmDescription')}
      cancelLabel={t('proposal.edit.cancel')}
      confirmLabel={t('proposal.item.cancelButton')}
      variant="danger"
      onConfirm={async () => {
        await mutateAsync(proposalId);
        onSuccess?.();
      }}
    />
  );
};
