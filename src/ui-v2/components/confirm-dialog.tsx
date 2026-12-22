'use client';

import * as React from 'react';

import { Button } from './button';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from './modal';

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  /** Текст або кілька абзаців (<p>…</p>): обгортка — div, тож вкладені <p> валідні. */
  description?: React.ReactNode;
  confirmLabel: React.ReactNode;
  cancelLabel: React.ReactNode;
  /** `danger` — для незворотних дій: відхилити, скасувати, видалити. */
  variant?: 'primary' | 'danger';
  /**
   * Дія після підтвердження. Поки проміс не завершився, кнопка в стані loading,
   * а діалог не закривається (ні «Скасувати», ні Esc, ні клік поза ним).
   * Успіх — діалог закривається. Помилка — лишається відкритим, щоб можна було повторити;
   * тост помилки показує мутація через `meta.errorMessage`.
   */
  onConfirm: () => Promise<unknown> | void;
}

/** Єдиний патерн підтвердження дії із запитом до бекенду. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = 'primary',
  onConfirm,
}: ConfirmDialogProps) {
  const [pending, setPending] = React.useState(false);

  const handleOpenChange = (next: boolean) => {
    if (pending) return;
    onOpenChange(next);
  };

  const handleConfirm = async () => {
    setPending(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch {
      // Лишаємо діалог відкритим: помилку вже показав тост мутації.
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={handleOpenChange}>
      <ModalContent>
        <ModalHeader className="pb-6">
          <ModalTitle>{title}</ModalTitle>
          {description && (
            <ModalDescription asChild>
              <div className="flex flex-col gap-4">{description}</div>
            </ModalDescription>
          )}
        </ModalHeader>
        <ModalFooter>
          <Button variant="outline" disabled={pending} onClick={() => handleOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button variant={variant} loading={pending} onClick={() => void handleConfirm()}>
            {confirmLabel}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
