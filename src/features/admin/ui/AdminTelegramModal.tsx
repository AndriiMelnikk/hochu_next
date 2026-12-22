'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useLingui } from '@lingui/react';
import { useAdminTelegramMutations, useAdminTelegramStatus } from '@/entities/admin';
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/ui-v2';

/** Кнопка + вікно підключення бота: запити на модерацію приходять співробітнику в Telegram. */
export function AdminTelegramModal() {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const [open, setOpen] = useState(false);
  const [deepLink, setDeepLink] = useState<string | null>(null);
  const waiting = open && deepLink !== null;
  const { data: status } = useAdminTelegramStatus({ poll: waiting });
  const { createLinkToken, unlink } = useAdminTelegramMutations();
  const linked = status?.linked ?? false;

  useEffect(() => {
    if (linked && deepLink) {
      setDeepLink(null);
      toast.success(t('admin.telegram.linkedToast'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linked, deepLink]);

  const connect = async () => {
    try {
      const token = await createLinkToken.mutateAsync();
      setDeepLink(token.deepLink);
      window.open(token.deepLink, '_blank', 'noopener,noreferrer');
    } catch {
      toast.error(t('admin.telegram.error'));
    }
  };

  const disconnect = async () => {
    try {
      await unlink.mutateAsync();
      toast.success(t('admin.telegram.disconnected'));
    } catch {
      toast.error(t('admin.telegram.error'));
    }
  };

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <Send />
        <span className="sr-only sm:not-sr-only">{t('admin.telegram.button')}</span>
        {linked && <span aria-hidden className="size-2 rounded-full bg-v2-success" />}
      </Button>
      <Modal
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setDeepLink(null);
        }}
      >
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{t('admin.telegram.title')}</ModalTitle>
            <ModalDescription>{t('admin.telegram.description')}</ModalDescription>
          </ModalHeader>
          <ModalBody>
            <div className="space-y-3">
              <p className="text-base font-[500] text-v2-ink">
                {linked
                  ? `${t('admin.telegram.connected')}${
                      status?.telegramUsername ? `: @${status.telegramUsername}` : ''
                    }`
                  : t('admin.telegram.notConnected')}
              </p>
              {status && !status.available && (
                <p className="text-sm text-v2-danger">{t('admin.telegram.unavailable')}</p>
              )}
              {waiting && !linked && (
                <div className="space-y-2 rounded-v2-lg bg-v2-surface-subtle p-4">
                  <p className="text-sm text-v2-ink">{t('admin.telegram.waiting')}</p>
                  <a
                    href={deepLink ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-[500] text-v2-primary hover:underline"
                  >
                    <ExternalLink className="size-4" />
                    {t('admin.telegram.openBot')}
                  </a>
                </div>
              )}
              <p className="text-sm text-v2-muted">{t('admin.telegram.permissionHint')}</p>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t('admin.telegram.close')}
            </Button>
            {linked ? (
              <Button
                type="button"
                variant="outline"
                onClick={disconnect}
                disabled={unlink.isPending}
              >
                {t('admin.telegram.disconnect')}
              </Button>
            ) : (
              <Button
                type="button"
                onClick={connect}
                disabled={createLinkToken.isPending || status?.available === false}
              >
                {t('admin.telegram.connect')}
              </Button>
            )}
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
