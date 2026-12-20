'use client';

import { Suspense, useState } from 'react';
import { useLingui } from '@lingui/react';
import { useQueryClient } from '@tanstack/react-query';
import ImageLightbox from '@/widgets/app/ImageLightbox';
import { RequestStatus, useRequest, IRequest, requestKeys } from '@/entities/request';
import { useMe, useUserContacts, hasFilledContacts, userKeys } from '@/entities/user';
import {
  ProposalStatus,
  ProposalRejectionReason,
  useCanPropose,
  useProposals,
  proposalKeys,
} from '@/entities/proposal';
import { RequestInfo, RequestSidebar, RequestStatusBanner, StatusGuide } from '@/features/requests';
import { formatBudget } from '@/features/requests/utils/formatBudget';
import { CreateProposalForm, ProposalList } from '@/features/proposals';
import { DiscussionForm, DiscussionList } from '@/features/discussions';
import { EditContactChannelsModal, SwitchProfileModal } from '@/features/user';
import { Breadcrumbs } from '@shared/ui/breadcrumbs';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Container,
  ErrorState,
  LoadingState,
  StickyActionBar,
  StickyActionBarSpacer,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/ui-v2';
import { Ban, LogIn, Phone, UserPlus, Users } from 'lucide-react';
import Link from '@/shared/ui/link';
import { usePathname } from 'next/navigation';
import { routes } from '@/app/router/routes';
import { useUrlTab } from '@/shared/hooks';
import { AuthPromptModal, getReturnUrlFromLocation } from '@/features/auth';

const PROPOSAL_TABS = ['proposals', 'rejected', 'discussion'] as const;

export default function RequestDetailContent({
  id,
  initialData,
  categoryTrail,
}: {
  id: string;
  initialData?: IRequest | null;
  categoryTrail?: Array<{ title: string; slug: string }>;
}) {
  const { i18n } = useLingui();
  const t = (id: string, values?: Record<string, string | number>) => i18n._(id, values);
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const returnUrl = getReturnUrlFromLocation(pathname);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);

  const { data: request, isLoading } = useRequest(id, {
    initialData: initialData ?? undefined,
    staleTime: 60_000,
  });
  const { data: canProposeData } = useCanPropose(request?._id);
  const { data: user } = useMe();
  const {
    data: contacts,
    isLoading: isContactsLoading,
    isError: isContactsError,
  } = useUserContacts(user?.profile?._id, {
    enabled:
      !!user?.profile?._id &&
      (canProposeData?.canPropose === true ||
        canProposeData?.reason === ProposalRejectionReason.NO_CONTACTS),
  });
  const { data: completedProposals } = useProposals(id, {
    status: ProposalStatus.COMPLETED,
    page: 1,
    pageSize: 100,
  });

  const isOwner = !!request && !!user && request.buyerId?._id === user.profile?._id;

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeLightboxImages, setActiveLightboxImages] = useState<string[]>([]);
  const [contactsModalOpen, setContactsModalOpen] = useState(false);
  const [switchProfileModalOpen, setSwitchProfileModalOpen] = useState(false);
  // ?tab=rejected — «Відхилені» відкриваються посиланням і не скидаються після «Назад»
  const [proposalsTab, setProposalsTab] = useUrlTab('tab', PROPOSAL_TABS, 'proposals');

  // Discussion state
  const [replyTo, setReplyTo] = useState<number | null>(null);

  const handleDiscussionSubmit = (text: string) => {
    console.log('Discussion message:', text, 'Reply to:', replyTo);
    setReplyTo(null);
  };

  const formatTimeAgo = (dateString: string) => {
    // Simple time ago formatter (should use a library like date-fns)
    return new Date(dateString).toLocaleDateString(i18n.locale === 'uk' ? 'uk-UA' : 'en-US');
  };

  const handleImageClick = (images: string[], index: number) => {
    setActiveLightboxImages(images);
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleApply = () => {
    if (!user) {
      setAuthPromptOpen(true);
      return;
    }
    document
      .getElementById('proposal-form')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleProposalSuccess = () => {
    if (request?._id) {
      void queryClient.invalidateQueries({ queryKey: proposalKeys.canPropose(request._id) });
      void queryClient.invalidateQueries({ queryKey: proposalKeys.lists(request._id) });
      void queryClient.invalidateQueries({ queryKey: requestKeys.detail(request._id) });
    }
  };

  if (isLoading) {
    return <LoadingState className="min-h-[50vh]" />;
  }

  if (!request) {
    return <ErrorState className="min-h-[50vh]" message={t('request.detail.loadingError')} />;
  }

  const buyer = request.buyerId;
  const executorCompletedProposalForCurrentUser = completedProposals?.results.find(
    (proposal) => proposal.sellerId === user?.profile?._id,
  );
  const canCurrentUserReviewBuyer =
    !!executorCompletedProposalForCurrentUser && request.status === RequestStatus.COMPLETED;

  const budget = formatBudget(request, t, i18n.locale);

  const lightboxImages =
    activeLightboxImages.length > 0 ? activeLightboxImages : request.images || [];

  const contactsFilled = hasFilledContacts(contacts);
  const noContactsFromList = !isContactsLoading && !isContactsError && !contactsFilled;
  const blockedByMissingContacts =
    noContactsFromList &&
    (canProposeData?.canPropose === true ||
      canProposeData?.reason === ProposalRejectionReason.NO_CONTACTS);
  const rawCannotProposeReason = blockedByMissingContacts
    ? ProposalRejectionReason.NO_CONTACTS
    : !canProposeData?.canPropose && canProposeData?.reason !== ProposalRejectionReason.NO_CONTACTS
      ? canProposeData?.reason
      : undefined;
  // Неактивний запит пояснює банер статусу вгорі — друге повідомлення про те саме не потрібне
  const cannotProposeReason =
    request.status !== RequestStatus.ACTIVE ||
    rawCannotProposeReason === ProposalRejectionReason.REQUEST_NOT_ACTIVE
      ? undefined
      : rawCannotProposeReason;
  const categorySlug = categoryTrail?.[categoryTrail.length - 1]?.slug;
  const showProposalForm =
    !blockedByMissingContacts &&
    !isContactsLoading &&
    (canProposeData?.canPropose === true ||
      (canProposeData?.reason === ProposalRejectionReason.NO_CONTACTS && contactsFilled));
  return (
    <Container className="ui-v2">
      <Breadcrumbs
        categoryId={request.category.id}
        categoryTrail={categoryTrail}
        currentLabel={request.title}
      />

      <RequestStatusBanner
        status={request.status}
        isOwner={isOwner}
        similarHref={categorySlug ? routes.CATEGORY(categorySlug) : routes.REQUEST}
        className="mb-6"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <RequestInfo
            request={request}
            onImageClick={handleImageClick}
            formatTimeAgo={formatTimeAgo}
            isOwner={isOwner}
            executorReviewProps={
              canCurrentUserReviewBuyer && buyer?._id && executorCompletedProposalForCurrentUser
                ? {
                    targetProfileId: buyer._id,
                    proposalId: executorCompletedProposalForCurrentUser._id,
                  }
                : undefined
            }
            onActionSuccess={() => {
              queryClient.invalidateQueries({ queryKey: requestKeys.detail(request._id) });
            }}
          />

          {(canProposeData?.canPropose ||
            canProposeData?.reason === ProposalRejectionReason.NO_CONTACTS) &&
            isContactsLoading && <LoadingState />}

          {showProposalForm && (
            <div id="proposal-form" className="scroll-mt-24">
              <CreateProposalForm
                budget={budget}
                requestId={request._id}
                onSuccess={handleProposalSuccess}
              />
            </div>
          )}

          {cannotProposeReason && (
            <Alert tone="warning" id="proposal-form" className="scroll-mt-24">
              <Ban />
              <AlertTitle>{t('request.detail.cannotPropose')}</AlertTitle>
              <AlertDescription className="flex flex-col gap-3">
                <span>{t(`proposal.rejection.${cannotProposeReason}`)}</span>
                {cannotProposeReason === ProposalRejectionReason.NOT_SELLER && user && (
                  <div className="pt-1">
                    <Button size="sm" onClick={() => setSwitchProfileModalOpen(true)}>
                      <Users />
                      {t('request.detail.switchToSeller')}
                    </Button>
                  </div>
                )}
                {cannotProposeReason === ProposalRejectionReason.NO_CONTACTS && user && (
                  <div className="pt-1">
                    <Button size="sm" onClick={() => setContactsModalOpen(true)}>
                      <Phone />
                      {t('request.detail.addContacts')}
                    </Button>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {user && (
            <>
              <EditContactChannelsModal
                user={user}
                open={contactsModalOpen}
                onOpenChange={setContactsModalOpen}
                onSuccess={() => {
                  void queryClient.invalidateQueries({
                    queryKey: userKeys.contacts(user.profile._id),
                  });
                  if (request._id) {
                    void queryClient.invalidateQueries({
                      queryKey: proposalKeys.canPropose(request._id),
                    });
                  }
                }}
              />
              <SwitchProfileModal
                open={switchProfileModalOpen}
                onOpenChange={setSwitchProfileModalOpen}
                onSuccess={() => {
                  if (request._id) {
                    void queryClient.invalidateQueries({
                      queryKey: proposalKeys.canPropose(request._id),
                    });
                  }
                }}
              />
            </>
          )}

          {/* Tabs for Proposals and Discussion */}
          <Tabs value={proposalsTab} onValueChange={setProposalsTab}>
            <div className="overflow-x-auto">
              <TabsList className="min-w-max">
                <TabsTrigger value="proposals">
                  {t('request.detail.tabs.proposals', { count: request.pendingProposalsCount })}
                </TabsTrigger>

                <TabsTrigger value="rejected">
                  {t('request.detail.tabs.rejected', { count: request.rejectedProposalsCount })}
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Received Proposals Tab */}
            <TabsContent value="proposals" className="pt-6">
              <Suspense fallback={<LoadingState />}>
                <ProposalList
                  requestId={request._id}
                  onImageClick={handleImageClick}
                  isOwner={isOwner}
                  currentUserId={user?.profile?._id}
                  onProposalSuccess={handleProposalSuccess}
                  buyerId={buyer?._id}
                  type="pending"
                  requestStatus={request.status}
                  knownCount={request.pendingProposalsCount}
                />
              </Suspense>
            </TabsContent>

            {/* Rejected Proposals Tab */}
            <TabsContent value="rejected" className="pt-6">
              <Suspense fallback={<LoadingState />}>
                <ProposalList
                  requestId={request._id}
                  onImageClick={handleImageClick}
                  isOwner={isOwner}
                  currentUserId={user?.profile?._id}
                  onProposalSuccess={handleProposalSuccess}
                  buyerId={buyer?._id}
                  status={ProposalStatus.REJECTED}
                  type="rejected"
                  knownCount={request.rejectedProposalsCount}
                />
              </Suspense>
            </TabsContent>

            {/* Public Discussion Tab */}
            <TabsContent value="discussion" className="pt-6">
              <p className="text-sm text-v2-muted mb-6">{t('request.detail.discussion.empty')}</p>

              <DiscussionList />

              <DiscussionForm
                replyTo={replyTo}
                onCancelReply={() => setReplyTo(null)}
                onSubmit={handleDiscussionSubmit}
              />
            </TabsContent>
          </Tabs>

          <StatusGuide />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <RequestSidebar
            buyer={buyer}
            onApply={isOwner || request.status !== RequestStatus.ACTIVE ? undefined : handleApply}
          />
        </div>
      </div>
      {/* Мобільна нижня панель дій (Apply now / Save job в Upwork); на lg+ дія — у сайдбарі */}
      {!isOwner && request.status === RequestStatus.ACTIVE && (
        <>
          <StickyActionBarSpacer />
          <StickyActionBar>
            <Button size="md" className="h-12 w-full text-base" onClick={handleApply}>
              {t('request.sidebar.apply')}
            </Button>
          </StickyActionBar>
        </>
      )}
      {/* Гість бачить ту саму кнопку «Подати пропозицію», а вхід пропонуємо в модалці */}
      {!user && (
        <AuthPromptModal
          open={authPromptOpen}
          onOpenChange={setAuthPromptOpen}
          title={t('request.detail.proposalAuthRequired.title')}
          description={t('request.detail.proposalAuthRequired.description')}
          returnUrl={returnUrl}
        />
      )}
      <ImageLightbox
        images={lightboxImages}
        initialIndex={lightboxIndex}
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
      />
    </Container>
  );
}
