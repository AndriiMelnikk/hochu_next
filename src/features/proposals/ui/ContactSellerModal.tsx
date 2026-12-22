'use client';

import { useLingui } from '@lingui/react';
import {
  Phone,
  Mail,
  Globe,
  Instagram,
  Facebook,
  Send,
  MessageCircle,
  MessageSquare,
} from 'lucide-react';
import { useUserContacts } from '@/entities/user/hooks/useUserContacts';
import { ContactChannel } from '@/entities/user/types/User';
import Link from '@/shared/ui/link';
import {
  Button,
  ErrorState,
  LoadingState,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  ModalTitle,
} from '@/ui-v2';

interface ContactSellerModalProps {
  userId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CHANNEL_ICONS: Record<ContactChannel, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  phone: Phone,
  email: Mail,
  website: Globe,
  instagram: Instagram,
  facebook: Facebook,
  telegram: Send,
  viber: MessageSquare,
  whatsapp: MessageCircle,
};

const getHref = (channel: ContactChannel, value: string) => {
  switch (channel) {
    case 'phone':
      return `tel:${value}`;
    case 'email':
      return `mailto:${value}`;
    case 'instagram':
      return `https://instagram.com/${value.replace('@', '')}`;
    case 'facebook':
      return `https://facebook.com/${value}`;
    case 'telegram':
      return `https://t.me/${value.replace('@', '')}`;
    case 'viber':
      return `viber://chat?number=${value.replace(/[^0-9]/g, '')}`;
    case 'whatsapp':
      return `https://wa.me/${value.replace(/[^0-9]/g, '')}`;
    case 'website':
      return value.startsWith('http') ? value : `https://${value}`;
    default:
      return value;
  }
};

export const ContactSellerModal = ({ userId, open, onOpenChange }: ContactSellerModalProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  const {
    data: contacts,
    isLoading,
    isError,
    isRefetching,
    refetch,
  } = useUserContacts(userId, {
    enabled: open,
  });

  const validContacts = contacts
    ? (Object.entries(contacts) as [ContactChannel, string][]).filter(([_, value]) => value)
    : [];

  const hasContacts = validContacts.length > 0;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="sm:max-w-md">
        <ModalHeader>
          <ModalTitle>{t('proposal.contact.title')}</ModalTitle>
        </ModalHeader>

        <ModalBody className="pb-6">
          {isLoading ? (
            <LoadingState className="py-8" />
          ) : isError ? (
            <ErrorState
              className="py-8"
              message={t('proposal.contact.loadError')}
              retry={{
                label: t('common.error.retry'),
                onClick: () => void refetch(),
                loading: isRefetching,
              }}
            />
          ) : !hasContacts ? (
            <div className="text-center text-v2-muted py-8">{t('proposal.contact.noContacts')}</div>
          ) : (
            <div className="grid gap-3">
              {validContacts.map(([channel, value]) => {
                const Icon = CHANNEL_ICONS[channel] || MessageCircle;
                const href = getHref(channel, value);

                return (
                  <Button
                    key={channel}
                    variant="outline"
                    className="w-full justify-start h-auto py-3 px-4"
                    asChild
                  >
                    <Link href={href} target="_blank" rel="noopener noreferrer">
                      <Icon className="h-5 w-5 mr-3 text-v2-primary" />
                      <div className="flex flex-col items-start gap-0.5">
                        <span className="font-medium capitalize text-v2-ink">
                          {t(`contact.channel.${channel}`)}
                        </span>
                        <span className="text-sm text-v2-muted font-normal break-all">{value}</span>
                      </div>
                    </Link>
                  </Button>
                );
              })}
            </div>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};
