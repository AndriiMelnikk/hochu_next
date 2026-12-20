'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useLingui } from '@lingui/react';
import { useCategories } from '@/entities/category';
import { cn } from '@/lib/utils';
import { Button, Checkbox } from '@/ui-v2';

interface CategoryChipsSelectProps {
  value: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}

interface Node {
  id: string;
  name: string;
  parentId: string | null;
}

/**
 * Вибір кількох категорій: обрані — чипами, вибір — вбудованою панеллю з пошуком і деревом.
 * Батьківська категорія покриває всі підкатегорії (так фільтрує бекенд), тому підкатегорії
 * обраного батька позначені й неактивні, а зайві дочірні id прибираються.
 * Панель вбудована, а не у випадному списку: так вона нормально прокручується всередині модалки.
 */
export const CategoryChipsSelect = ({ value, onChange, disabled }: CategoryChipsSelectProps) => {
  const { i18n } = useLingui();
  const t = (id: string, values?: Record<string, string | number>) => i18n._(id, values);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const { data: categories = [], isLoading, isError } = useCategories();

  const { byId, byParent } = useMemo(() => {
    const byId = new Map<string, Node>();
    const byParent = new Map<string, Node[]>();
    categories.forEach((cat) => {
      const node = { id: cat._id, name: cat.title, parentId: cat.parentId || null };
      byId.set(node.id, node);
      const key = node.parentId ?? 'root';
      byParent.set(key, [...(byParent.get(key) ?? []), node]);
    });
    return { byId, byParent };
  }, [categories]);

  const ancestors = (id: string) => {
    const result: Node[] = [];
    let cur = byId.get(id);
    while (cur?.parentId) {
      cur = byId.get(cur.parentId);
      if (cur) result.unshift(cur);
    }
    return result;
  };

  const descendants = (id: string): string[] =>
    (byParent.get(id) ?? []).flatMap((child) => [child.id, ...descendants(child.id)]);

  const selected = new Set(value);
  const coveredBy = (id: string) => ancestors(id).find((a) => selected.has(a.id));

  const toggle = (id: string, checked: boolean) => {
    if (checked) {
      const inner = new Set(descendants(id));
      onChange([...value.filter((v) => !inner.has(v)), id]);
    } else {
      onChange(value.filter((v) => v !== id));
    }
  };

  const toggleExpanded = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const q = query.trim().toLowerCase();
  const matches = q ? [...byId.values()].filter((n) => n.name.toLowerCase().includes(q)) : [];

  const renderRow = (node: Node, depth: number, showPath = false) => {
    const children = byParent.get(node.id) ?? [];
    const parent = coveredBy(node.id);
    const isChecked = selected.has(node.id) || !!parent;
    const someInside = !isChecked && descendants(node.id).some((d) => selected.has(d));
    const isOpen = expanded.has(node.id);
    const inputId = `category-pick-${node.id}`;
    const path = showPath ? ancestors(node.id).map((a) => a.name) : [];

    return (
      <li key={node.id}>
        <div
          className={cn(
            'flex min-h-11 items-center gap-2 rounded-v2-lg pr-1 hover:bg-v2-hover',
            selected.has(node.id) && 'bg-v2-info-bg',
          )}
          style={{ paddingLeft: 8 + depth * 20 }}
        >
          <Checkbox
            id={inputId}
            checked={isChecked ? true : someInside ? 'indeterminate' : false}
            disabled={disabled || !!parent}
            onCheckedChange={(next) => toggle(node.id, next === true)}
          />
          <label
            htmlFor={inputId}
            className={cn(
              'min-w-0 flex-1 cursor-pointer py-2 text-sm',
              parent ? 'cursor-default text-v2-muted' : 'text-v2-ink',
              selected.has(node.id) && 'font-[550]',
            )}
          >
            {path.length > 0 && (
              <span className="block truncate text-xs text-v2-muted">{path.join(' → ')}</span>
            )}
            <span className="block truncate">{node.name}</span>
            {parent && !showPath && (
              <span className="block truncate text-xs">
                {t('profile.notifications.categories.coveredBy', { name: parent.name })}
              </span>
            )}
          </label>
          {!showPath && children.length > 0 && (
            <button
              type="button"
              aria-expanded={isOpen}
              aria-label={t('profile.notifications.categories.expand')}
              onClick={() => toggleExpanded(node.id)}
              className="inline-flex size-9 shrink-0 items-center justify-center gap-0.5 rounded-v2-pill text-xs text-v2-muted hover:bg-v2-surface-muted"
            >
              <ChevronDown className={cn('size-4 transition-transform', isOpen && 'rotate-180')} />
            </button>
          )}
        </div>
        {!showPath && isOpen && children.length > 0 && (
          <ul>{children.map((child) => renderRow(child, depth + 1))}</ul>
        )}
      </li>
    );
  };

  const roots = byParent.get('root') ?? [];
  const unavailable = isLoading || isError;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {value.length === 0 ? (
          <span className="text-sm text-v2-muted">
            {t('profile.notifications.categories.allHint')}
          </span>
        ) : (
          value.map((id) => {
            const node = byId.get(id);
            return (
              <span
                key={id}
                className="inline-flex max-w-full items-center gap-1 rounded-v2-pill border border-v2-primary bg-v2-info-bg py-1 pl-3 pr-1 text-sm font-[500] text-v2-ink"
              >
                <span className="truncate">{node?.name ?? '…'}</span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => toggle(id, false)}
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-full hover:bg-v2-surface"
                  aria-label={t('profile.notifications.subscriptions.removeCategory')}
                >
                  <X className="size-3.5" />
                </button>
              </span>
            );
          })
        )}
      </div>

      {!open ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || unavailable}
          onClick={() => setOpen(true)}
        >
          <SlidersHorizontal />
          {isLoading
            ? t('request.create.categoriesLoading')
            : isError
              ? t('request.create.categoriesError')
              : value.length > 0
                ? t('profile.notifications.categories.edit')
                : t('profile.notifications.categories.choose')}
        </Button>
      ) : (
        <div className="overflow-hidden rounded-v2-xl border border-v2-border bg-v2-surface">
          <div className="relative border-b border-v2-border">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-v2-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('profile.notifications.categories.search')}
              className="h-11 w-full bg-transparent pl-9 pr-3 text-sm text-v2-ink placeholder:text-v2-muted focus:outline-none"
            />
          </div>
          <ul className="max-h-72 overflow-y-auto overscroll-contain p-1">
            {q ? (
              matches.length > 0 ? (
                matches.map((node) => renderRow(node, 0, true))
              ) : (
                <li className="px-3 py-4 text-sm text-v2-muted">
                  {t('request.create.categoriesEmpty')}
                </li>
              )
            ) : (
              roots.map((node) => renderRow(node, 0))
            )}
          </ul>
          <div className="flex items-center justify-between gap-2 border-t border-v2-border px-3 py-2">
            <span className="text-sm text-v2-muted">
              {t('profile.notifications.categories.selected', { count: value.length })}
            </span>
            <div className="flex gap-2">
              {value.length > 0 && (
                <Button type="button" variant="ghost" size="sm" onClick={() => onChange([])}>
                  {t('profile.notifications.categories.clear')}
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setOpen(false);
                  setQuery('');
                }}
              >
                {t('profile.notifications.categories.done')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
