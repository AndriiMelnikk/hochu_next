'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useLingui } from '@lingui/react';
import { useReportResolution } from '@/entities/admin';
import { getAdminErrorMessage } from '@/features/admin';
import {
  Button,
  Label,
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Textarea,
} from '@/ui-v2';

/** Закрити скаргу (порушення підтверджено) або відхилити (порушення немає) з приміткою. */
export function ResolveReportDialog({
  target,
  onClose,
}: {
  target: { id: string; status: 'resolved' | 'rejected'; title: string };
  onClose: () => void;
}) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const { resolve } = useReportResolution();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    try {
      await resolve.mutateAsync({
        id: target.id,
        status: target.status,
        note: note.trim() || undefined,
      });
      toast.success(t(`admin.reports.done.${target.status}`));
      onClose();
    } catch (e) {
      setError(getAdminErrorMessage(e, t));
    }
  };

  return (
    <Modal open onOpenChange={(open) => !open && !resolve.isPending && onClose()}>
      <ModalContent className="max-w-[480px]">
        <ModalHeader>
          <ModalTitle>{t(`admin.reports.dialog.${target.status}`)}</ModalTitle>
          <ModalDescription>{target.title}</ModalDescription>
        </ModalHeader>
        <ModalBody className="space-y-2">
          <Label htmlFor="report-note">{t('admin.reports.note')}</Label>
          <Textarea
            id="report-note"
            value={note}
            maxLength={500}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('admin.reports.notePlaceholder')}
          />
          <p role="alert" className="min-h-5 text-sm text-v2-danger">
            {error}
          </p>
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" onClick={onClose} disabled={resolve.isPending}>
            {t('admin.users.ban.cancel')}
          </Button>
          <Button
            variant={target.status === 'resolved' ? 'primary' : 'outline'}
            loading={resolve.isPending}
            onClick={() => void submit()}
          >
            {t(`admin.reports.action.${target.status}`)}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
