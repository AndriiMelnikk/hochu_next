'use client';

import { useState } from 'react';
import { EyeOff, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { useLingui } from '@lingui/react';
import { useProposalModeration, type IAdminProposal } from '@/entities/admin';
import { PermissionGate, RejectReasonDialog, getAdminErrorMessage } from '@/features/admin';
import { Button } from '@/ui-v2';

/** Приховати (з причиною) або повернути пропозицію. */
export function ProposalActions({
  proposal,
  withLabel,
}: {
  proposal: Pick<IAdminProposal, 'id' | 'title' | 'hidden'>;
  withLabel?: boolean;
}) {
  const { i18n } = useLingui();
  const t = (id: string, v?: Record<string, string | number>) => i18n._(id, v);
  const { hide, restore } = useProposalModeration();
  const [hideOpen, setHideOpen] = useState(false);

  const doRestore = async () => {
    try {
      await restore.mutateAsync(proposal.id);
      toast.success(t('admin.proposals.restored'));
    } catch (e) {
      toast.error(getAdminErrorMessage(e, (id) => t(id)));
    }
  };

  return (
    <PermissionGate permission="moderation.proposals">
      {proposal.hidden ? (
        <Button
          variant={withLabel ? 'outline' : 'ghost'}
          shape={withLabel ? undefined : 'circle'}
          aria-label={t('admin.proposals.restore')}
          disabled={restore.isPending}
          onClick={() => void doRestore()}
        >
          <RotateCcw className="h-4 w-4" />
          {withLabel && t('admin.proposals.restore')}
        </Button>
      ) : (
        <Button
          variant={withLabel ? 'danger' : 'ghost'}
          shape={withLabel ? undefined : 'circle'}
          aria-label={t('admin.proposals.hide')}
          className={withLabel ? undefined : 'text-v2-danger'}
          onClick={() => setHideOpen(true)}
        >
          <EyeOff className="h-4 w-4" />
          {withLabel && t('admin.proposals.hide')}
        </Button>
      )}
      <RejectReasonDialog
        open={hideOpen}
        onOpenChange={setHideOpen}
        title={t('admin.proposals.hideTitle')}
        description={proposal.title}
        confirmLabel={t('admin.proposals.hide')}
        onConfirm={async (reason) => {
          await hide.mutateAsync({ id: proposal.id, reason });
          toast.success(t('admin.proposals.hidden'));
        }}
      />
    </PermissionGate>
  );
}
