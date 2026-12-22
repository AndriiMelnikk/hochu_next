'use client';

import { useLingui } from '@lingui/react';
import { LogIn, UserPlus } from 'lucide-react';
import Link from '@/shared/ui/link';
import { routes } from '@/app/router/routes';
import { buildAuthHref } from '../lib/returnUrl';
import {
  Button,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/ui-v2';

interface AuthPromptModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  /** Куди повернути після входу чи реєстрації (шлях без локалі, напр. routes.CREATE). */
  returnUrl: string;
}

/** Просить увійти чи зареєструватися, щоб завершити дію, і повертає назад після входу. */
export function AuthPromptModal({
  open,
  onOpenChange,
  title,
  description,
  returnUrl,
}: AuthPromptModalProps) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[440px]">
        <ModalHeader className="pb-6">
          <ModalTitle>{title}</ModalTitle>
          <ModalDescription>{description}</ModalDescription>
        </ModalHeader>
        <ModalFooter className="flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center">
          <Button asChild variant="outline" className="gap-2 sm:flex-1">
            <Link href={buildAuthHref(routes.LOGIN, returnUrl)}>
              <LogIn className="size-4" />
              {t('request.create.authRequired.login')}
            </Link>
          </Button>
          <Button asChild className="gap-2 sm:flex-1">
            <Link href={buildAuthHref(routes.REGISTER, returnUrl)}>
              <UserPlus className="size-4" />
              {t('request.create.authRequired.register')}
            </Link>
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
