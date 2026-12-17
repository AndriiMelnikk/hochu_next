'use client';

import { useState } from 'react';
import { Ban, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useLingui } from '@lingui/react';
import { useUserBlocking, type BlockDuration } from '@/entities/admin';
import { getAdminErrorMessage } from '../lib/errorMessage';
import { REJECT_REASON_MIN } from './RejectReasonDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Label,
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@/ui-v2';

const DURATIONS: BlockDuration[] = ['24h', '7d', '30d', 'permanent'];

interface BlockUserActionsProps {
  accountId: string;
  userName: string;
  status: 'active' | 'blocked';
  /** Показати текстові кнопки замість іконок (у картці користувача). */
  withLabel?: boolean;
}

/** Блокування / розблокування акаунта (усі його профілі) з причиною і строком. */
export function BlockUserActions({
  accountId,
  userName,
  status,
  withLabel,
}: BlockUserActionsProps) {
  const { i18n } = useLingui();
  const t = (id: string, values?: Record<string, string | number>) => i18n._(id, values);
  const { block, unblock } = useUserBlocking();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState<BlockDuration>('7d');
  const [error, setError] = useState<string | null>(null);

  if (status === 'blocked') {
    return (
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant={withLabel ? 'outline' : 'ghost'}
            shape={withLabel ? undefined : 'circle'}
            aria-label={t('admin.users.unban')}
            disabled={unblock.isPending}
          >
            <CheckCircle className="h-4 w-4 text-v2-primary" />
            {withLabel && t('admin.users.unban')}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('admin.users.unban.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.users.unban.description', { name: userName })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('admin.users.ban.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                try {
                  await unblock.mutateAsync(accountId);
                  toast.success(t('admin.actions.unbanSuccess'), { description: userName });
                } catch (e) {
                  toast.error(getAdminErrorMessage(e, (id) => t(id)));
                }
              }}
            >
              {t('admin.users.unban.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  const close = (next: boolean) => {
    if (block.isPending) return;
    if (!next) {
      setReason('');
      setDuration('7d');
      setError(null);
    }
    setOpen(next);
  };

  const submit = async () => {
    if (reason.trim().length < REJECT_REASON_MIN) {
      return setError(t('admin.reject.reasonTooShort', { min: REJECT_REASON_MIN }));
    }
    try {
      await block.mutateAsync({ id: accountId, duration, reason: reason.trim() });
      toast.success(t('admin.actions.banSuccess'), { description: userName });
      close(false);
    } catch (e) {
      setError(getAdminErrorMessage(e, (id) => t(id)));
    }
  };

  return (
    <>
      <Button
        variant={withLabel ? 'danger' : 'ghost'}
        shape={withLabel ? undefined : 'circle'}
        aria-label={t('admin.users.ban.confirm')}
        className={withLabel ? undefined : 'text-v2-danger'}
        onClick={() => setOpen(true)}
      >
        <Ban className="h-4 w-4" />
        {withLabel && t('admin.users.ban.confirm')}
      </Button>
      <Modal open={open} onOpenChange={close}>
        <ModalContent className="max-w-[480px]">
          <ModalHeader>
            <ModalTitle>{t('admin.users.ban.title')}</ModalTitle>
            <ModalDescription>
              {t('admin.users.ban.userLabel')} <span className="font-medium">{userName}</span>
            </ModalDescription>
          </ModalHeader>
          <ModalBody className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ban-reason">{t('admin.users.ban.reasonLabel')}</Label>
              <Textarea
                id="ban-reason"
                value={reason}
                maxLength={500}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t('admin.users.ban.reasonPlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ban-duration">{t('admin.users.ban.durationLabel')}</Label>
              <Select value={duration} onValueChange={(v) => setDuration(v as BlockDuration)}>
                <SelectTrigger id="ban-duration">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DURATIONS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {t(`admin.users.ban.duration.${d}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-v2-muted">{t('admin.users.ban.hint')}</p>
            <p role="alert" className="min-h-5 text-sm text-v2-danger">
              {error}
            </p>
          </ModalBody>
          <ModalFooter>
            <Button variant="outline" onClick={() => close(false)}>
              {t('admin.users.ban.cancel')}
            </Button>
            <Button variant="danger" disabled={block.isPending} onClick={() => void submit()}>
              {t('admin.users.ban.confirm')}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
