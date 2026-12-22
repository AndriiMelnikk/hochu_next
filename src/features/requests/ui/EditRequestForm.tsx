'use client';

import { focusFirstInvalidField } from '@/shared/utils';
import { useMemo, useState, useEffect, useRef } from 'react';
import { useLingui } from '@lingui/react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image';
import { toast } from 'sonner';
import { applyServerFieldErrors, getErrorMessage } from '@shared/api';
import { AlignLeft, FileText, Wallet, MapPin, Clock, Upload, Tag, Package, X } from 'lucide-react';

import { MAX_IMAGES, ACCEPTED_IMAGE_ACCEPT_ATTR, isAcceptedImageFile } from '@/shared/utils';

import { cn } from '@/lib/utils';
import { useCategories } from '@/entities/category';
import {
  updateRequestSchema,
  useDeleteUploadedFile,
  useUpdateRequest,
  useUploadImages,
  ItemCondition,
  type IUpdateRequestRequest,
  type IRequest,
  REQUEST_URGENCY,
  REQUEST_URGENCY_LABELS,
} from '@/entities/request';
import {
  Button,
  Form,
  FormControl,
  FormDescription,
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
  CityCombobox,
  CascadingSelect,
  type CascadingSelectItem,
} from '@/ui-v2';

/** Поля, помилки яких бекенд може повернути й ми покажемо біля поля. */
const SERVER_FIELDS = [
  'title',
  'description',
  'category',
  'budgetMin',
  'budgetMax',
  'location',
  'urgency',
  'itemCondition',
  'images',
] as const;

const urgencyOptions = Object.values(REQUEST_URGENCY).map((value) => ({
  value,
  labelKey: REQUEST_URGENCY_LABELS[value],
}));

interface EditRequestFormProps {
  request: IRequest;
  onSuccess: () => void;
  onCancel?: () => void;
}

type EditRequestFormValues = IUpdateRequestRequest & {
  title: string;
  description: string;
  category: string;
  budgetMin: number | undefined;
  budgetMax: number | undefined;
  location: string;
  urgency: number;
  itemCondition: ItemCondition;
};

export const EditRequestForm = ({ request, onSuccess, onCancel }: EditRequestFormProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const updateRequest = useUpdateRequest({ meta: { successMessage: t('request.edit.success') } });
  const uploadImages = useUploadImages();
  const deleteFile = useDeleteUploadedFile();
  // Збереження = завантажити нові фото + оновити запит: кнопка в loading на весь цей час
  const isSubmitting = uploadImages.isPending || updateRequest.isPending;

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useCategories();

  const [urlsToDelete, setUrlsToDelete] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<{ file: File; previewUrl: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<EditRequestFormValues>({
    resolver: zodResolver(updateRequestSchema),
    defaultValues: {
      title: request.title ?? '',
      description: request.description ?? '',
      category: request.category?.id ?? '',
      budgetMin: request.budgetMin ?? undefined,
      budgetMax: request.budgetMax ?? undefined,
      location: request.location ?? '',
      urgency: request.urgency ?? undefined,
      itemCondition: request.itemCondition ?? ItemCondition.NEW,
      images: request.images ?? [],
    },
  });

  useEffect(() => {
    form.reset({
      title: request.title ?? '',
      description: request.description ?? '',
      category: request.category?.id ?? '',
      budgetMin: request.budgetMin ?? undefined,
      budgetMax: request.budgetMax ?? undefined,
      location: request.location ?? '',
      urgency: request.urgency ?? undefined,
      itemCondition: request.itemCondition ?? ItemCondition.NEW,
      images: request.images ?? [],
    });
  }, [request, form]);

  const { handleSubmit, setError, control } = form;
  const selectedCategoryId = (useWatch({ control, name: 'category' }) as string) ?? '';

  const keptExistingUrls = useMemo(
    () => (request.images ?? []).filter((url) => !urlsToDelete.includes(url)),
    [request.images, urlsToDelete],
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

  const categoryPlaceholder = isCategoriesLoading
    ? t('request.create.categoriesLoading')
    : t('request.create.categoryPlaceholder');
  const categoryEmptyLabel = isCategoriesError
    ? t('request.create.categoriesError')
    : t('request.create.categoriesEmpty');
  const isCategoryDisabled = isCategoriesLoading || isCategoriesError;

  const sortedActiveCategories = useMemo(() => {
    return categories
      .filter((item) => item.isActive !== false)
      .slice()
      .sort((a, b) => {
        const orderDiff = (a.order ?? 0) - (b.order ?? 0);
        if (orderDiff !== 0) return orderDiff;
        return a.title.localeCompare(b.title, 'uk');
      });
  }, [categories]);

  const categoriesById = useMemo(() => {
    return new Map(sortedActiveCategories.map((item) => [item._id, item]));
  }, [sortedActiveCategories]);

  const cascadingCategoryItems: CascadingSelectItem[] = useMemo(() => {
    return sortedActiveCategories.map((item) => ({
      id: item._id,
      name: item.title,
      parentId: item.parentId,
    }));
  }, [sortedActiveCategories]);

  const handleFilesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files?.length) return;
    const currentCount = keptExistingUrls.length + newFiles.length;
    if (currentCount + files.length > MAX_IMAGES) {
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

  const onSubmit = async (data: EditRequestFormValues) => {
    try {
      const newUrls = newFiles.length
        ? await uploadImages.mutateAsync(newFiles.map(({ file }) => file))
        : [];
      const finalImages = [...keptExistingUrls, ...newUrls];

      const payload: IUpdateRequestRequest = {
        title: data.title,
        description: data.description,
        category: data.category || undefined,
        budgetMin: data.budgetMin ?? undefined,
        budgetMax: data.budgetMax ?? undefined,
        location: data.location || undefined,
        urgency: data.urgency,
        itemCondition: data.itemCondition,
        images: finalImages.length ? finalImages : undefined,
      };
      await updateRequest.mutateAsync({ id: request._id, data: payload });

      // Прибирання прибраних фото не блокує успіх: запит уже збережено
      urlsToDelete.forEach((url) => deleteFile.mutate(url));

      onSuccess();
    } catch (err) {
      // Помилка конкретного поля — під полем; тост лише для загальної помилки
      if (applyServerFieldErrors(err, SERVER_FIELDS, setError)) focusFirstInvalidField();
      else toast.error(getErrorMessage(err, t('request.edit.error')));
    }
  };

  // Помилки показані під полями — лише ведемо до першої
  const onInvalid = () => focusFirstInvalidField();

  const handleCategorySelect = (categoryId: string | null, onChange: (value: string) => void) => {
    if (categoryId === null) {
      onChange('');
      return;
    }
    const selected = categoriesById.get(categoryId);
    onChange(selected?._id ?? '');
  };

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="flex min-h-0 flex-1 flex-col">
        <ModalBody className="space-y-6">
          <FormField
            control={control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-semibold flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-v2-primary" />
                  {t('request.create.titleLabel')}
                </FormLabel>
                <FormControl>
                  <Input
                    maxLength={255}
                    placeholder={t('request.create.titlePlaceholder')}
                    className="text-base"
                    disabled={isSubmitting}
                    {...field}
                  />
                </FormControl>
                <FormDescription>{t('request.create.titleHint')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-semibold flex items-center">
                  <Tag className="h-5 w-5 mr-2 text-v2-primary" />
                  {t('request.create.categoryLabel')}
                </FormLabel>
                <FormControl>
                  <CascadingSelect
                    items={cascadingCategoryItems}
                    value={selectedCategoryId}
                    onValueChange={(categoryId) => {
                      handleCategorySelect(categoryId, field.onChange);
                    }}
                    clearable
                    placeholder={categoryPlaceholder}
                    emptyLabel={categoryEmptyLabel}
                    disabled={isCategoryDisabled || isSubmitting}
                    className="text-base"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-semibold flex items-center">
                  <AlignLeft className="h-5 w-5 mr-2 text-v2-primary" />
                  {t('request.create.descriptionLabel')}
                </FormLabel>
                <FormControl>
                  <Textarea
                    maxLength={5000}
                    placeholder={t('request.create.descriptionPlaceholder')}
                    rows={6}
                    className="text-base"
                    disabled={isSubmitting}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={control}
              name="budgetMin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold flex items-center">
                    <Wallet className="h-5 w-5 mr-2 text-v2-primary" />
                    {t('request.create.budgetMinLabel')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder={t('request.create.budgetMinPlaceholder')}
                      className="text-base"
                      disabled={isSubmitting}
                      value={field.value ?? ''}
                      onChange={(event) =>
                        field.onChange(event.target.value === '' ? '' : Number(event.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="budgetMax"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold flex items-center">
                    <Wallet className="h-5 w-5 mr-2 text-v2-primary" />
                    {t('request.create.budgetMaxLabel')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder={t('request.create.budgetMaxPlaceholder')}
                      className="text-base"
                      disabled={isSubmitting}
                      value={field.value ?? ''}
                      onChange={(event) =>
                        field.onChange(event.target.value === '' ? '' : Number(event.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={control}
            name="location"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="text-base font-semibold flex items-center">
                  <MapPin className="h-5 w-5 mr-2 text-v2-primary" />
                  {t('request.create.locationLabel')}
                </FormLabel>
                <FormControl>
                  <CityCombobox
                    value={field.value || null}
                    onValueChange={(city) => field.onChange(city ?? '')}
                    disabled={isSubmitting}
                    placeholder={t('request.create.locationPlaceholder')}
                    searchPlaceholder={t('request.create.locationPlaceholder')}
                    searchingLabel={t('request.create.locationSearching')}
                    notFoundLabel={t('request.create.locationNotFound')}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="urgency"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-semibold flex items-center">
                  <Clock className="h-5 w-5 mr-2 text-v2-primary" />
                  {t('request.create.urgencyLabel')}
                </FormLabel>
                <Select
                  value={field.value?.toString()}
                  onValueChange={(val) => field.onChange(Number(val))}
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="urgency" className="text-base">
                    <SelectValue placeholder={t('request.create.urgencyPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {urgencyOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value.toString()}>
                        {t(option.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="itemCondition"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-semibold flex items-center">
                  <Package className="h-5 w-5 mr-2 text-v2-primary" />
                  {t('request.create.itemConditionLabel')}
                </FormLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                  <SelectTrigger id="itemCondition" className="text-base">
                    <SelectValue placeholder={t('request.create.itemConditionPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ItemCondition.NEW}>
                      {t('request.create.itemConditionNew')}
                    </SelectItem>
                    <SelectItem value={ItemCondition.USED}>
                      {t('request.create.itemConditionUsed')}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="images"
            render={() => (
              <FormItem>
                <FormLabel className="text-base font-semibold flex items-center">
                  <Upload className="h-5 w-5 mr-2 text-v2-primary" />
                  {t('request.create.filesLabel')}
                </FormLabel>
                <div>
                  <input
                    ref={fileInputRef}
                    id="files"
                    type="file"
                    accept={ACCEPTED_IMAGE_ACCEPT_ATTR}
                    multiple
                    className="hidden"
                    disabled={isSubmitting || displayItems.length >= MAX_IMAGES}
                    onChange={handleFilesChange}
                  />
                  <FormControl>
                    <div
                      role="button"
                      tabIndex={0}
                      className={cn(
                        'border-2 border-dashed border-v2-border rounded-v2-lg p-8 text-center transition-colors cursor-pointer',
                        isSubmitting || displayItems.length >= MAX_IMAGES
                          ? 'opacity-60 cursor-not-allowed'
                          : 'hover:border-v2-primary',
                      )}
                      onClick={() =>
                        !isSubmitting &&
                        displayItems.length < MAX_IMAGES &&
                        fileInputRef.current?.click()
                      }
                      onKeyDown={(e) =>
                        e.key === 'Enter' &&
                        !isSubmitting &&
                        displayItems.length < MAX_IMAGES &&
                        fileInputRef.current?.click()
                      }
                    >
                      <Upload className="h-12 w-12 text-v2-muted mx-auto mb-4" />
                      <p className="text-v2-muted mb-2">{t('request.create.filesHintPrimary')}</p>
                      <p className="text-sm text-v2-muted">
                        {i18n._('request.create.filesHintSecondary', { max: MAX_IMAGES })}
                      </p>
                      {displayItems.length > 0 && (
                        <p className="text-sm text-v2-muted mt-2">
                          {displayItems.length}/{MAX_IMAGES}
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
                            alt={i18n._('request.create.imageAlt', { index: index + 1 })}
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
                <FormMessage />
              </FormItem>
            )}
          />
        </ModalBody>

        <ModalFooter className="flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center">
          {onCancel && (
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={onCancel}>
              {t('request.edit.cancel')}
            </Button>
          )}
          <Button type="submit" loading={isSubmitting}>
            {t('request.edit.submit')}
          </Button>
        </ModalFooter>
      </form>
    </Form>
  );
};
