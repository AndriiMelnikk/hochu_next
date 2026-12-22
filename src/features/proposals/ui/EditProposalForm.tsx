'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AlignLeft, Clock, FileText, Package, ShieldCheck, Upload, Wallet, X } from 'lucide-react';
import { useLingui } from '@lingui/react';
import { useForm, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { getErrorMessage } from '@shared/api';
import type { z } from 'zod';

import { cn } from '@/lib/utils';
import { ACCEPTED_IMAGE_ACCEPT_ATTR, isAcceptedImageFile } from '@/shared/utils';

import { ItemCondition, useDeleteUploadedFile, useUploadImages } from '@/entities/request';
import {
  updateProposalSchema,
  type IProposalWithSeller,
  PROPOSAL_DELIVERY_TIME,
  PROPOSAL_DELIVERY_TIME_LABELS,
  PROPOSAL_WARRANTY,
  PROPOSAL_WARRANTY_LABELS,
} from '@/entities/proposal';
import { useUpdateProposal } from '@/entities/proposal/hooks/useUpdateProposal';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  ModalBody,
  ModalFooter,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@/ui-v2';

const MAX_PROPOSAL_IMAGES = 5;

type EditProposalFormValues = z.infer<typeof updateProposalSchema>;

interface EditProposalFormProps {
  proposal: IProposalWithSeller;
  onSuccess: () => void;
  onCancel?: () => void;
}

export const EditProposalForm = ({ proposal, onSuccess, onCancel }: EditProposalFormProps) => {
  const { i18n } = useLingui();
  const t = (id: string, values?: Record<string, string | number>) => i18n._(id, values);
  const updateProposal = useUpdateProposal(proposal.requestId, proposal._id, {
    meta: { successMessage: t('proposal.edit.success') },
  });
  const uploadImages = useUploadImages();
  const deleteFile = useDeleteUploadedFile();
  // Збереження = завантажити нові фото + оновити пропозицію: кнопка в loading на весь цей час
  const isSubmitting = uploadImages.isPending || updateProposal.isPending;

  const [urlsToDelete, setUrlsToDelete] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<{ file: File; previewUrl: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<EditProposalFormValues>({
    resolver: zodResolver(updateProposalSchema),
    defaultValues: {
      price: proposal.price ?? 0,
      title: proposal.title ?? '',
      description: proposal.description ?? '',
      estimatedTime: proposal.estimatedTime ?? undefined,
      warranty: proposal.warranty ?? undefined,
      itemCondition: proposal.itemCondition ?? ItemCondition.NEW,
      images: proposal.images ?? [],
    },
  });

  useEffect(() => {
    form.reset({
      price: proposal.price ?? 0,
      title: proposal.title ?? '',
      description: proposal.description ?? '',
      estimatedTime: proposal.estimatedTime ?? undefined,
      warranty: proposal.warranty ?? undefined,
      itemCondition: proposal.itemCondition ?? ItemCondition.NEW,
      images: proposal.images ?? [],
    });
  }, [proposal, form]);

  const keptExistingUrls = useMemo(
    () => (proposal.images ?? []).filter((url) => !urlsToDelete.includes(url)),
    [proposal.images, urlsToDelete],
  );
  const displayItems = useMemo(
    () => [
      ...keptExistingUrls.map((url) => ({ type: 'existing' as const, url })),
      ...newFiles.map(({ previewUrl }) => ({ type: 'new' as const, url: previewUrl })),
    ],
    [keptExistingUrls, newFiles],
  );

  const newFilesRef = useRef(newFiles);
  useEffect(() => {
    newFilesRef.current = newFiles;
  }, [newFiles]);
  useEffect(() => {
    return () => {
      newFilesRef.current.forEach(({ previewUrl }) => URL.revokeObjectURL(previewUrl));
    };
  }, []);

  const handleFilesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files?.length) return;
    const currentCount = keptExistingUrls.length + newFiles.length;
    if (currentCount + files.length > MAX_PROPOSAL_IMAGES) {
      toast.error(t('request.create.filesMaxError'));
      event.target.value = '';
      return;
    }
    const toAdd = Array.from(files).filter(isAcceptedImageFile);
    if (toAdd.length < files.length) {
      toast.error(t('request.create.filesTypeError'));
    }
    if (!toAdd.length) {
      event.target.value = '';
      return;
    }
    const withPreviews = toAdd.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setNewFiles((prev) => [...prev, ...withPreviews]);
    event.target.value = '';
  };

  const removeImage = (index: number) => {
    if (index < keptExistingUrls.length) {
      const url = keptExistingUrls[index];
      setUrlsToDelete((prev) => [...prev, url]);
    } else {
      const fileIndex = index - keptExistingUrls.length;
      setNewFiles((prev) => {
        const next = [...prev];
        const removed = next.splice(fileIndex, 1)[0];
        if (removed) URL.revokeObjectURL(removed.previewUrl);
        return next;
      });
    }
  };

  const onSubmit = async (data: EditProposalFormValues) => {
    try {
      const newUrls = newFiles.length
        ? await uploadImages.mutateAsync(newFiles.map(({ file }) => file))
        : [];
      const finalImages = [...keptExistingUrls, ...newUrls];

      await updateProposal.mutateAsync({
        price: data.price,
        title: data.title,
        description: data.description,
        estimatedTime: data.estimatedTime,
        warranty: data.warranty ?? undefined,
        itemCondition: data.itemCondition,
        images: finalImages,
      });

      // Прибирання прибраних фото не блокує успіх: пропозицію вже збережено
      urlsToDelete.forEach((url) => deleteFile.mutate(url));

      onSuccess();
    } catch (error) {
      toast.error(getErrorMessage(error, t('proposal.edit.error')));
    }
  };

  const onInvalid = (errors: FieldErrors<EditProposalFormValues>) => {
    console.warn('EditProposal validation errors:', errors);
    toast.error(t('proposal.create.validation.checkFields'));
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, onInvalid)}
        className="flex min-h-0 flex-1 flex-col"
      >
        <ModalBody className="space-y-5">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-semibold flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-v2-primary" />
                  {t('proposal.create.proposalTitleLabel')}
                </FormLabel>
                <FormControl>
                  <Input
                    maxLength={255}
                    placeholder={t('proposal.create.proposalTitlePlaceholder')}
                    className="text-base"
                    disabled={isSubmitting}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-semibold flex items-center">
                  <AlignLeft className="h-5 w-5 mr-2 text-v2-primary" />
                  {t('proposal.create.descriptionLabel')}
                </FormLabel>
                <FormControl>
                  <Textarea
                    maxLength={5000}
                    placeholder={t('proposal.create.descriptionPlaceholder')}
                    rows={6}
                    className="text-base"
                    disabled={isSubmitting}
                    {...field}
                  />
                </FormControl>
                <div className="text-sm text-v2-muted">
                  {t('proposal.create.charsCount', { count: field.value.length })}
                </div>
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold flex items-center">
                    <Wallet className="h-5 w-5 mr-2 text-v2-primary" />
                    {t('proposal.create.priceLabel')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      className="text-base"
                      disabled={isSubmitting}
                      value={field.value ?? ''}
                      onChange={(event) =>
                        field.onChange(event.target.value === '' ? '' : Number(event.target.value))
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="itemCondition"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold flex items-center">
                    <Package className="h-5 w-5 mr-2 text-v2-primary" />
                    {t('proposal.create.itemConditionLabel')}
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger className="text-base">
                        <SelectValue placeholder={t('proposal.create.itemConditionPlaceholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={ItemCondition.NEW}>
                        {t('proposal.create.itemConditionNew')}
                      </SelectItem>
                      <SelectItem value={ItemCondition.USED}>
                        {t('proposal.create.itemConditionUsed')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="estimatedTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold flex items-center">
                    <Clock className="h-5 w-5 mr-2 text-v2-primary" />
                    {t('proposal.create.deliveryTimeLabel')}
                  </FormLabel>
                  <Select
                    onValueChange={(val) => field.onChange(Number(val))}
                    value={field.value?.toString()}
                    disabled={isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger className="text-base">
                        <SelectValue placeholder={t('proposal.create.deliveryTimePlaceholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(PROPOSAL_DELIVERY_TIME).map((value) => (
                        <SelectItem key={value} value={value.toString()}>
                          {t(PROPOSAL_DELIVERY_TIME_LABELS[value])}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="warranty"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold flex items-center">
                    <ShieldCheck className="h-5 w-5 mr-2 text-v2-primary" />
                    {t('proposal.create.warrantyLabel')}
                  </FormLabel>
                  <Select
                    onValueChange={(val) => field.onChange(Number(val))}
                    value={field.value?.toString()}
                    disabled={isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger className="text-base">
                        <SelectValue placeholder={t('proposal.create.warrantyPlaceholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(PROPOSAL_WARRANTY).map((value) => (
                        <SelectItem key={value} value={value.toString()}>
                          {t(PROPOSAL_WARRANTY_LABELS[value])}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="images"
            render={() => (
              <FormItem>
                <FormLabel className="text-base font-semibold flex items-center">
                  <Upload className="h-5 w-5 mr-2 text-v2-primary" />
                  {t('proposal.create.imagesLabel')}
                </FormLabel>
                <div>
                  <input
                    ref={fileInputRef}
                    id="proposal-edit-files"
                    type="file"
                    accept={ACCEPTED_IMAGE_ACCEPT_ATTR}
                    multiple
                    className="hidden"
                    disabled={isSubmitting || displayItems.length >= MAX_PROPOSAL_IMAGES}
                    onChange={handleFilesChange}
                  />
                  <FormControl>
                    <div
                      role="button"
                      tabIndex={0}
                      className={cn(
                        'border-2 border-dashed border-v2-border rounded-v2-lg p-6 text-center transition-colors cursor-pointer',
                        isSubmitting || displayItems.length >= MAX_PROPOSAL_IMAGES
                          ? 'opacity-60 cursor-not-allowed'
                          : 'hover:border-v2-primary',
                      )}
                      onClick={() =>
                        !isSubmitting &&
                        displayItems.length < MAX_PROPOSAL_IMAGES &&
                        fileInputRef.current?.click()
                      }
                      onKeyDown={(e) =>
                        e.key === 'Enter' &&
                        !isSubmitting &&
                        displayItems.length < MAX_PROPOSAL_IMAGES &&
                        fileInputRef.current?.click()
                      }
                    >
                      <Upload className="h-10 w-10 text-v2-muted mx-auto mb-3" />
                      <p className="text-sm text-v2-muted mb-1">{t('proposal.create.dragDrop')}</p>
                      <p className="text-xs text-v2-muted">{t('proposal.create.imagesHint')}</p>
                      {displayItems.length > 0 && (
                        <p className="text-sm text-v2-muted mt-2">
                          {displayItems.length}/{MAX_PROPOSAL_IMAGES}
                        </p>
                      )}
                    </div>
                  </FormControl>
                  {displayItems.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4">
                      {displayItems.map((item, index) => (
                        <div
                          key={item.type === 'existing' ? item.url : `${item.url}-${index}`}
                          className="relative aspect-square rounded-v2-lg overflow-hidden border border-v2-border bg-v2-surface-subtle group"
                        >
                          <Image
                            src={item.url}
                            alt={t('proposal.detail.images.alt', { index: index + 1 })}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 50vw, 25vw"
                            unoptimized
                          />
                          <button
                            type="button"
                            aria-label={t('request.create.filesRemove')}
                            className="absolute top-2 right-2 rounded-sm bg-v2-danger text-white p-1.5 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
                            onClick={() => removeImage(index)}
                            disabled={isSubmitting}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </FormItem>
            )}
          />
        </ModalBody>

        <ModalFooter className="flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center">
          {onCancel && (
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={onCancel}>
              {t('proposal.edit.cancel')}
            </Button>
          )}
          <Button type="submit" loading={isSubmitting}>
            {t('proposal.edit.submit')}
          </Button>
        </ModalFooter>
      </form>
    </Form>
  );
};
