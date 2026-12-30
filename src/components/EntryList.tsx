import React from 'react';
import { Check, Copy, Plus, Star } from 'lucide-react';
import { NavSection, VaultEntry } from '../types';
import { analyzePasswordStrength } from '../utils/password';
import { IconTile } from './IconTile';
import { StrengthMeter } from './StrengthMeter';

interface EntryListProps {
  nav: NavSection;
  entries: VaultEntry[];
  totalCount: number;
  strongCount: number;
  issueCount: number;
  selectedId: string | null;
  copiedId: string | null;
  searchQuery: string;
  onSelectEntry: (id: string) => void;
  onQuickCopy: (entry: VaultEntry) => void;
  onOpenAudit: () => void;
  onNewEntry: () => void;
  mobileHidden: boolean;
}

export const EntryList: React.FC<EntryListProps> = ({
  nav,
  entries,
  totalCount,
  strongCount,
  issueCount,
  selectedId,
  copiedId,
  searchQuery,
  onSelectEntry,
  onQuickCopy,
  onOpenAudit,
  onNewEntry,
  mobileHidden,
}) => {
  const getHeaderMeta = () => {
    if (nav.type === 'favorites') {
      return {
        eyebrow: '本地密码库',
        prefix: '我的',
        accent: '收藏夹',
        listLabel: '收藏条目',
      };
    }
    if (nav.type === 'category') {
      return {
        eyebrow: '分类筛选',
        prefix: '分类 · ',
        accent: nav.category,
        listLabel: `${nav.category}条目`,
      };
    }
    return {
      eyebrow: '本地密码库',
      prefix: '全部',
      accent: '密码',
      listLabel: '全部条目',
    };
  };

  const meta = getHeaderMeta();

  return (
    <section className={`vault-list-column ${mobileHidden ? 'mobile-hidden' : ''}`}>
      <div className="page-eyebrow">
        <span className="eyebrow-sq" />
        <span>{meta.eyebrow}</span>
      </div>

      <h1 className="page-title">
        <span>{meta.prefix}</span>
        <span className="page-title-accent">{meta.accent}</span>
      </h1>

      <p className="page-subtitle">
        {searchQuery.trim()
          ? `搜索“${searchQuery.trim()}”匹配到 ${entries.length} 个账号，全部保存在这台设备上。`
          : `共 ${entries.length} 个账号，全部保存在这台设备上。`}
      </p>

      <div className="kpi-grid">
        <div className="kpi-card">
          <IconTile icon="grid" tone="green" size="md" />
          <div>
            <div className="kpi-label">已存条目</div>
            <div className="kpi-value mono">{totalCount}</div>
          </div>
        </div>

        <div className="kpi-card">
          <IconTile icon="shield-check" tone="blue" size="md" />
          <div>
            <div className="kpi-label">强密码</div>
            <div className="kpi-value mono">{strongCount}</div>
          </div>
        </div>

        <button
          type="button"
          className="kpi-card clickable"
          onClick={onOpenAudit}
          title="查看待处理的弱密码或重复密码"
        >
          <IconTile icon="alert-triangle" tone="amber" size="md" />
          <div>
            <div className="kpi-label">待处理</div>
            <div className="kpi-value mono">{issueCount}</div>
          </div>
        </button>
      </div>

      <div className="entries-panel">
        <div className="entries-panel-header">
          <div className="entries-panel-title-wrap">
            <span>{meta.listLabel}</span>
            <span className="count-chip mono">{entries.length}</span>
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
              {searchQuery.trim() ? '未找到匹配的密码条目' : '当前列表还没有密码条目'}
            </div>
            <div style={{ fontSize: 12.5 }}>
              {searchQuery.trim()
                ? '尝试更换关键词，或清空搜索框查看全部条目。'
                : '点击下方按钮生成并保存你的第一个高强度本地密码。'}
            </div>
            {!searchQuery.trim() && (
              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: 6 }}
                onClick={onNewEntry}
              >
                <Plus size={15} />
                <span>新建密码</span>
              </button>
            )}
          </div>
        ) : (
          <div>
            {entries.map((entry) => {
              const analysis = analyzePasswordStrength(entry.password);
              const isSelected = entry.id === selectedId;
              const isCopied = copiedId === entry.id;

              return (
                <div
                  key={entry.id}
                  role="button"
                  tabIndex={0}
                  className={`entry-row ${isSelected ? 'selected' : ''}`}
                  onClick={() => onSelectEntry(entry.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectEntry(entry.id);
                    }
                  }}
                >
                  <div className="entry-row-left">
                    <IconTile icon={entry.icon} tone={entry.accent} size="md" />
                    <div className="entry-row-info">
                      <div className="entry-row-title">
                        <span className="entry-row-title-text">{entry.title}</span>
                        {entry.favorite && (
                          <Star
                            size={13}
                            color="#F59E0B"
                            fill="#F59E0B"
                            style={{ flexShrink: 0 }}
                          />
                        )}
                      </div>
                      <div className="entry-row-username mono">{entry.username || '未填写账号'}</div>
                    </div>
                  </div>

                  <div className="entry-row-right">
                    <span className="category-tag">{entry.category}</span>
                    <StrengthMeter analysis={analysis} />
                    <button
                      type="button"
                      className="quick-copy-btn"
                      title="一键复制密码"
                      aria-label={`复制 ${entry.title} 的密码`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickCopy(entry);
                      }}
                    >
                      {isCopied ? (
                        <Check size={14} color="var(--success)" />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
