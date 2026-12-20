'use client';

import { useLingui } from '@lingui/react';
import { useAcceptProposal } from '@/entities/proposal/hooks/useAcceptProposal';
import { ConfirmDialog } from '@/ui-v2';

interface AcceptProposalModalProps {
  requestId: string;
  proposalId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const AcceptProposalModal = ({
  requestId,
  proposalId,
  open,
  onOpenChange,
  onSuccess,
}: AcceptProposalModalProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  const { mutateAsync } = useAcceptProposal(requestId, {
    meta: {
      successMessage: t('proposal.accept.success'),
      errorMessage: t('proposal.accept.error'),
    },
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('proposal.accept.confirmTitle')}
      description={
        <>
          <p>{t('proposal.accept.confirmDescription_1')}</p>
          <p>{t('proposal.accept.confirmDescription_2')}</p>
          <p>{t('proposal.accept.confirmDescription_3')}</p>
        </>
      }
      cancelLabel={t('proposal.edit.cancel')}
      confirmLabel={t('proposal.accept.submit')}
      onConfirm={async () => {
        await mutateAsync(proposalId);
        onSuccess?.();
      }}
    />
  );
};
