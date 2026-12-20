'use client';

import { useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useLingui } from '@lingui/react';
import { getAdminErrorMessage } from '../lib/errorMessage';
import { RejectReasonDialog } from './RejectReasonDialog';
import { Button, ConfirmDialog } from '@/ui-v2';

interface ApproveRejectActionsProps {
  entityLabel: string;
  /** Реальні дії (бекенд). Без них компонент працює як демо-заглушка і лише викликає `onResolved`. */
  onApprove?: () => Promise<void>;
  onReject?: (reason: string) => Promise<void>;
  onResolved?: () => void;
  /** Показати лише одну з дій (напр. не можна схвалити вже схвалений запит). */
  canApprove?: boolean;
  canReject?: boolean;
}

export function ApproveRejectActions({
  entityLabel,
  onApprove,
  onReject,
  onResolved,
  canApprove = true,
  canReject = true,
}: ApproveRejectActionsProps) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);

  /** Помилку показуємо тут і кидаємо далі, щоб ConfirmDialog лишився відкритим. */
  const handleApprove = async () => {
    if (!onApprove) {
      toast.success(t('admin.actions.approveSuccess'), { description: entityLabel });
      onResolved?.();
      return;
    }
    try {
      await onApprove();
    } catch (e) {
      toast.error(getAdminErrorMessage(e, t));
      throw e;
    }
    toast.success(t('admin.requests.toast.approved'), { description: entityLabel });
    onResolved?.();
  };

  const handleReject = async (reason: string) => {
    if (!onReject) {
      toast.success(t('admin.actions.rejectSuccess'), { description: reason });
      onResolved?.();
      return;
    }
    await onReject(reason);
    toast.success(t('admin.requests.toast.rejected'), { description: entityLabel });
    onResolved?.();
  };

  return (
    <div className="flex gap-2">
      {canApprove && (
        <>
          <Button
            variant="ghost"
            shape="circle"
            aria-label={t('admin.actions.approve')}
            onClick={() => setApproveOpen(true)}
          >
            <CheckCircle className="h-4 w-4 text-v2-primary" />
          </Button>
          <ConfirmDialog
            open={approveOpen}
            onOpenChange={setApproveOpen}
            title={t('admin.requests.approve.title')}
            description={t('admin.requests.approve.description')}
            cancelLabel={t('admin.requests.approve.cancel')}
            confirmLabel={t('admin.requests.approve.confirm')}
            onConfirm={handleApprove}
          />
        </>
      )}

      {canReject && (
        <>
          <Button
            variant="ghost"
            shape="circle"
            aria-label={t('admin.actions.reject')}
            className="text-v2-danger"
            onClick={() => setRejectOpen(true)}
          >
            <XCircle className="h-4 w-4" />
          </Button>
          <RejectReasonDialog
            open={rejectOpen}
            onOpenChange={setRejectOpen}
            title={t('admin.requests.reject.title')}
            description={entityLabel}
            onConfirm={handleReject}
          />
        </>
      )}
    </div>
  );
}
