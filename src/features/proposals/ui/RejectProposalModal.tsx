'use client';

import { useLingui } from '@lingui/react';
import { useRejectProposal } from '@/entities/proposal/hooks/useRejectProposal';
import { ConfirmDialog } from '@/ui-v2';

interface RejectProposalModalProps {
  requestId: string;
  proposalId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const RejectProposalModal = ({
  requestId,
  proposalId,
  open,
  onOpenChange,
  onSuccess,
}: RejectProposalModalProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  const { mutateAsync } = useRejectProposal(requestId, {
    meta: {
      successMessage: t('proposal.reject.success'),
      errorMessage: t('proposal.reject.error'),
    },
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('proposal.reject.confirmTitle')}
      description={t('proposal.reject.confirmDescription')}
      cancelLabel={t('proposal.reject.cancel')}
      confirmLabel={t('proposal.reject.submit')}
      variant="danger"
      onConfirm={async () => {
        await mutateAsync(proposalId);
        onSuccess?.();
      }}
    />
  );
};
