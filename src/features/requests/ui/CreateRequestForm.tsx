'use client';

import { focusFirstInvalidField } from '@/shared/utils';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLingui } from '@lingui/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalizedRouter } from '@/shared/hooks/useLocalizedRouter';
import Image from 'next/image';
import { toast } from 'sonner';
import { applyServerFieldErrors, getErrorMessage } from '@shared/api';
import { ImagePlus, Loader2, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useCategories } from '@/entities/category';
import {
  MAX_IMAGES,
  ACCEPTED_IMAGE_ACCEPT_ATTR,
  getImageUploadErrorMessageKey,
  isAcceptedImageFile,
} from '@/shared/utils';
import {
  createRequestSchema,
  useCreateRequest,
  useDeleteUploadedFile,
  useDeletingFileUrls,
  useUploadImages,
  ItemCondition,
  type ICreateRequestRequest,
  REQUEST_URGENCY,
  REQUEST_URGENCY_LABELS,
} from '@/entities/request';
import { routes } from '@/app/router/routes';
import {
  clearCreateDraft,
  readCreateDraft,
  readCreateDraftTitle,
  saveCreateDraft,
} from '../lib/createDraft';
import { clearDraftImages, readDraftImages, saveDraftImages } from '../lib/draftImages';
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
  'images',
] as const satisfies readonly (keyof ICreateRequestRequest)[];

const urgencyOptions = Object.values(REQUEST_URGENCY).map((value) => ({
  value,
  labelKey: REQUEST_URGENCY_LABELS[value],
}));

const labelClass = 'text-sm font-medium text-v2-ink';

interface CreateRequestFormProps {
  /**
   * Гість може заповнити форму, але не опублікувати: після валідації чернетка
   * зберігається, і викликається onGuestSubmit (сторінка показує «увійдіть або зареєструйтесь»).
   * Після входу чернетка й фото відновлюються автоматично.
   */
  isGuest?: boolean;
  onGuestSubmit?: () => void;
}

/** Фото гостя ще не на сервері: тримаємо файл і локальне прев'ю. */
interface LocalImage {
  file: File;
  preview: string;
}

const toLocalImages = (files: File[]): LocalImage[] =>
  files.map((file) => ({ file, preview: URL.createObjectURL(file) }));

export const CreateRequestForm = ({ isGuest = false, onGuestSubmit }: CreateRequestFormProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const router = useLocalizedRouter();
  const createRequest = useCreateRequest({ meta: { successMessage: t('request.create.success') } });
  const uploadImages = useUploadImages();
  const deleteFile = useDeleteUploadedFile();
  const deletingUrls = useDeletingFileUrls();
  const isSubmitting = createRequest.isPending;
  const isUploading = uploadImages.isPending;

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useCategories();

  // Чернетка (гість заповнив до входу) має пріоритет над назвою з головної
  const [draft] = useState(readCreateDraft);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(draft?.category ?? '');
  const [localImages, setLocalImages] = useState<LocalImage[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<ICreateRequestRequest>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      title: readCreateDraftTitle(),
      description: '',
      category: '',
      budgetMin: undefined,
      budgetMax: undefined,
      location: '',
      urgency: undefined,
      itemCondition: ItemCondition.NEW,
      ...draft,
      images: [],
    },
  });

  const { handleSubmit, setError, control, watch, setValue, getValues } = form;

  // Фото чернетки: гостю показуємо локально, після входу — одразу завантажуємо на сервер.
  // Ref, бо StrictMode запускає ефект двічі, а завантажити треба один раз.
  const restoredImages = useRef(false);
  useEffect(() => {
    if (restoredImages.current) return;
    restoredImages.current = true;
    void readDraftImages().then(async (files) => {
      if (!files.length) return;
      if (isGuest) {
        setLocalImages(toLocalImages(files));
        return;
      }
      try {
        const urls = await uploadImages.mutateAsync(files);
        setValue('images', [...(getValues('images') ?? []), ...urls]);
        void clearDraftImages();
      } catch (error) {
        toast.error(t(getImageUploadErrorMessageKey(error)));
      }
    });
    if (draft && !isGuest) toast.info(t('request.create.draftRestored'));
    // Лише при першому показі форми
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Звільняємо object URL прев'ю, коли фото прибрали або форма зникла
  const localImagesRef = useRef(localImages);
  useEffect(() => {
    localImagesRef.current = localImages;
  }, [localImages]);
  useEffect(
    () => () => localImagesRef.current.forEach((img) => URL.revokeObjectURL(img.preview)),
    [],
  );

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

  const onSubmit = async (data: ICreateRequestRequest) => {
    if (isGuest) {
      const { images: _images, ...fields } = data;
      saveCreateDraft(fields);
      await saveDraftImages(localImages.map((img) => img.file));
      onGuestSubmit?.();
      return;
    }
    try {
      const created = await createRequest.mutateAsync(data);
      clearCreateDraft();
      router.push(routes.REQUEST_ID(created._id));
    } catch (err) {
      // Помилка конкретного поля — під полем; тост лише для загальної помилки
      if (applyServerFieldErrors(err, SERVER_FIELDS, setError)) focusFirstInvalidField();
      else toast.error(getErrorMessage(err, t('request.create.error')));
    }
  };

  // Помилки показані під полями — лише ведемо до першої
  const onInvalid = () => focusFirstInvalidField();

  const handleCategorySelect = (categoryId: string | null, onChange: (value: string) => void) => {
    if (categoryId === null) {
      setSelectedCategoryId('');
      onChange('');
      return;
    }
    setSelectedCategoryId(categoryId);
    const selected = categoriesById.get(categoryId);
    onChange(selected?._id ?? '');
  };

  const uploadedImages = watch('images') ?? [];
  const previews = isGuest
    ? localImages.map((img) => ({ key: img.preview, src: img.preview, isDeleting: false }))
    : uploadedImages.map((url) => ({ key: url, src: url, isDeleting: deletingUrls.includes(url) }));
  const imagesFull = previews.length >= MAX_IMAGES;
  const canPickFiles = !isUploading && !isSubmitting && !imagesFull;

  const handleFilesChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files?.length) return;
    if (previews.length + files.length > MAX_IMAGES) {
      toast.error(t('request.create.filesMaxError'));
      event.target.value = '';
      return;
    }
    const toUpload = Array.from(files).filter(isAcceptedImageFile);
    if (toUpload.length < files.length) {
      toast.error(t('request.create.filesTypeError'));
    }
    if (!toUpload.length) {
      event.target.value = '';
      return;
    }
    if (isGuest) {
      setLocalImages((prev) => [...prev, ...toLocalImages(toUpload)]);
      event.target.value = '';
      return;
    }
    try {
      const urls = await uploadImages.mutateAsync(toUpload);
      setValue('images', [...(getValues('images') ?? []), ...urls]);
    } catch (error) {
      toast.error(t(getImageUploadErrorMessageKey(error)));
    } finally {
      event.target.value = '';
    }
  };

  const removeImage = async (key: string) => {
    if (isGuest) {
      URL.revokeObjectURL(key);
      setLocalImages((prev) => prev.filter((img) => img.preview !== key));
      return;
    }
    try {
      await deleteFile.mutateAsync(key);
      // Беремо свіжий список: поки йшов запит, могли видалити інше фото
      setValue(
        'images',
        (getValues('images') ?? []).filter((url) => url !== key),
      );
    } catch {
      toast.error(t('request.create.deleteFileError'));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-5">
        <FormField
          control={control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>{t('request.create.titleLabel')}</FormLabel>
              <FormControl>
                <Input
                  maxLength={255}
                  placeholder={t('request.create.titlePlaceholder')}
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
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>{t('request.create.descriptionLabel')}</FormLabel>
              <FormControl>
                <Textarea
                  maxLength={5000}
                  placeholder={t('request.create.descriptionPlaceholder')}
                  rows={4}
                  disabled={isSubmitting}
                  {...field}
                />
              </FormControl>
              <FormDescription>{t('request.create.tipText')}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-4">
          <FormField
            control={control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>{t('request.create.categoryLabel')}</FormLabel>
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
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="itemCondition"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  {t('request.create.itemConditionLabel')}
                </FormLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                  <SelectTrigger id="itemCondition">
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
            name="budgetMin"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>{t('request.create.budgetMinLabel')}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder={t('request.create.budgetMinPlaceholder')}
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
                <FormLabel className={labelClass}>{t('request.create.budgetMaxLabel')}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder={t('request.create.budgetMaxPlaceholder')}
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
            name="location"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className={labelClass}>{t('request.create.locationLabel')}</FormLabel>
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
                <FormLabel className={labelClass}>{t('request.create.urgencyLabel')}</FormLabel>
                <Select
                  value={field.value?.toString()}
                  onValueChange={(val) => field.onChange(Number(val))}
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="urgency">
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
        </div>

        <FormField
          control={control}
          name="images"
          render={() => (
            <FormItem>
              <FormLabel className={labelClass}>{t('request.create.filesLabel')}</FormLabel>
              <FormControl>
                <div className="space-y-2">
                  <input
                    ref={fileInputRef}
                    id="files"
                    type="file"
                    accept={ACCEPTED_IMAGE_ACCEPT_ATTR}
                    multiple
                    className="hidden"
                    disabled={!canPickFiles}
                    onChange={handleFilesChange}
                  />
                  <div className="flex flex-wrap gap-3">
                    {previews.map((img, index) => (
                      <div
                        key={img.key}
                        className="group relative size-20 overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface-subtle sm:size-24"
                      >
                        <Image
                          src={img.src}
                          alt={i18n._('request.create.imageAlt', { index: index + 1 })}
                          fill
                          className={cn(
                            'object-cover transition-opacity',
                            img.isDeleting && 'opacity-50',
                          )}
                          sizes="96px"
                          unoptimized
                        />
                        {img.isDeleting ? (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Loader2 className="size-5 animate-spin text-v2-primary" />
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label={t('request.create.filesRemove')}
                            className="absolute right-1 top-1 rounded-full bg-v2-ink/70 p-1 text-white transition-opacity focus:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                            onClick={() => void removeImage(img.key)}
                            disabled={isSubmitting}
                          >
                            <X className="size-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    {!imagesFull && (
                      <button
                        type="button"
                        className={cn(
                          'flex size-20 flex-col items-center justify-center gap-1 rounded-v2-lg border border-dashed border-v2-border text-xs text-v2-muted transition-colors sm:size-24',
                          canPickFiles
                            ? 'hover:border-v2-primary hover:text-v2-primary'
                            : 'cursor-not-allowed opacity-60',
                        )}
                        onClick={() => canPickFiles && fileInputRef.current?.click()}
                        disabled={!canPickFiles}
                        aria-busy={isUploading || undefined}
                      >
                        {isUploading ? (
                          <Loader2 className="size-5 animate-spin text-v2-primary" />
                        ) : (
                          <ImagePlus className="size-5" />
                        )}
                        {previews.length}/{MAX_IMAGES}
                      </button>
                    )}
                  </div>
                  <FormDescription>
                    {i18n._('request.create.filesHintSecondary', { max: MAX_IMAGES })}
                  </FormDescription>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="mt-2 w-full" loading={isSubmitting}>
          {t('request.create.submitPublish')}
        </Button>
      </form>
    </Form>
  );
};
