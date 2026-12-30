import React, { RefObject, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Menu, Search, X } from 'lucide-react';
import { SortMode } from '../types';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortMode: SortMode;
  onSortChange: (mode: SortMode) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onOpenMobileMenu: () => void;
}

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'updated-desc', label: '最近更新' },
  { value: 'created-desc', label: '最近创建' },
  { value: 'title-asc', label: '名称 A-Z' },
  { value: 'strength-asc', label: '强度从低到高' },
  { value: 'strength-desc', label: '强度从高到低' },
];

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  onSearchChange,
  sortMode,
  onSortChange,
  searchInputRef,
  onOpenMobileMenu,
}) => {
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const currentSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortMode)?.label ?? '最近更新';

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-square-btn mobile-menu-btn"
        aria-label="打开菜单"
        onClick={onOpenMobileMenu}
      >
        <Menu size={18} />
      </button>

      <div className="search-box">
        <Search size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
        <input
          ref={searchInputRef}
          type="text"
          className="search-input"
          placeholder="搜索密码、账号或网址"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchQuery ? (
          <button
            type="button"
            className="icon-square-btn"
            style={{ width: 24, height: 24, border: 'none' }}
            aria-label="清空搜索"
            onClick={() => onSearchChange('')}
          >
            <X size={14} />
          </button>
        ) : (
          <kbd className="kbd-chip mono">Ctrl K</kbd>
        )}
      </div>

      <div className="sort-wrap" ref={sortRef}>
        <button
          type="button"
          className="sort-trigger"
          aria-expanded={sortOpen}
          aria-label="排序方式"
          onClick={() => setSortOpen((v) => !v)}
        >
          <span>{currentSortLabel}</span>
          <ChevronDown size={14} color="var(--text-secondary)" />
        </button>

        {sortOpen && (
          <div className="sort-menu" role="menu">
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="menuitem"
                className={`sort-option ${opt.value === sortMode ? 'active' : ''}`}
                onClick={() => {
                  onSortChange(opt.value);
                  setSortOpen(false);
                }}
              >
                <span>{opt.label}</span>
                {opt.value === sortMode && <Check size={13} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};
