'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useLingui } from '@lingui/react';
import { useStaffMutations, type IAdminStaffMember } from '@/entities/admin';
import { getAdminErrorMessage } from '@/features/admin';
import {
  Button,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/ui-v2';

export function EditStaffNameModal({
  member,
  onClose,
}: {
  member: IAdminStaffMember;
  onClose: () => void;
}) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const { update } = useStaffMutations();
  const [name, setName] = useState(member.name);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await update.mutateAsync({ id: member.id, patch: { name: name.trim() } });
      toast.success(t('admin.staff.saved'));
      onClose();
    } catch (err) {
      setError(getAdminErrorMessage(err, t));
    }
  };

  return (
    <Modal open onOpenChange={(open) => !open && !update.isPending && onClose()}>
      <ModalContent className="max-w-[420px]">
        <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
          <ModalHeader>
            <ModalTitle>{t('admin.staff.editName')}</ModalTitle>
          </ModalHeader>
          <ModalBody className="space-y-4">
            <p className="text-sm text-v2-muted">{member.login}</p>
            <div className="space-y-2">
              <Label htmlFor="staff-edit-name">{t('admin.staff.table.name')}</Label>
              <Input
                id="staff-edit-name"
                value={name}
                maxLength={100}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <p role="alert" className="min-h-5 text-sm text-v2-danger">
              {error}
            </p>
          </ModalBody>
          <ModalFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={update.isPending}>
              {t('admin.password.cancel')}
            </Button>
            <Button type="submit" loading={update.isPending}>
              {t('admin.rolesPage.save')}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
