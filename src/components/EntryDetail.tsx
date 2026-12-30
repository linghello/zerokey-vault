import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import { VaultEntry } from '../types';
import { analyzePasswordStrength, formatChineseDate } from '../utils/password';
import { IconTile } from './IconTile';
import { StrengthMeter } from './StrengthMeter';

interface EntryDetailProps {
  entry: VaultEntry | null;
  onToggleFavorite: (id: string) => void;
  onCopyText: (value: string, label: string, isSecret?: boolean) => void;
  onEdit: (entry: VaultEntry) => void;
  onDelete: (id: string) => void;
  mobileHidden: boolean;
  onMobileBack: () => void;
}

export const EntryDetail: React.FC<EntryDetailProps> = ({
  entry,
  onToggleFavorite,
  onCopyText,
  onEdit,
  onDelete,
  mobileHidden,
  onMobileBack,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    setShowPassword(false);
    setConfirmDelete(false);
    setCopiedField(null);
  }, [entry?.id]);

  const handleCopy = (fieldKey: string, value: string, label: string, isSecret = false) => {
    onCopyText(value, label, isSecret);
    setCopiedField(fieldKey);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === fieldKey ? null : prev));
    }, 1400);
  };

  if (!entry) {
    return (
      <aside className={`detail-column ${mobileHidden ? 'mobile-hidden' : ''}`}>
        <div className="detail-card" style={{ flex: 1, justifyContent: 'center' }}>
          <div className="empty-state">
            <KeyRound size={28} color="var(--text-muted)" />
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              未选择密码条目
            </div>
            <div style={{ fontSize: 12.5 }}>从左侧列表点击任意账号查看详情与密码强度</div>
          </div>
        </div>
      </aside>
    );
  }

  const analysis = analyzePasswordStrength(entry.password);
  const safeUrl = entry.url.trim()
    ? /^https?:\/\//i.test(entry.url.trim())
      ? entry.url.trim()
      : `https://${entry.url.trim()}`
    : '';
  const maskedDots = '•'.repeat(Math.max(12, Math.min(20, entry.password.length || 14)));

  return (
    <aside className={`detail-column ${mobileHidden ? 'mobile-hidden' : ''}`}>
      <button
        type="button"
        className="btn btn-secondary mobile-detail-back"
        onClick={onMobileBack}
      >
        <ArrowLeft size={15} />
        <span>返回列表</span>
      </button>

      <div className="detail-card">
        <div className="detail-header">
          <div className="detail-header-left">
            <IconTile icon={entry.icon} tone={entry.accent} size="lg" />
            <div style={{ minWidth: 0 }}>
              <div className="detail-eyebrow">
                <span className="eyebrow-sq accent" />
                <span>账号详情</span>
              </div>
              <h2 className="detail-title">{entry.title}</h2>
              <span className="category-tag">{entry.category}</span>
            </div>
          </div>

          <button
            type="button"
            className="icon-square-btn"
            title={entry.favorite ? '移出收藏夹' : '添加到收藏夹'}
            onClick={() => onToggleFavorite(entry.id)}
          >
            <Star
              size={16}
              color={entry.favorite ? '#F59E0B' : 'currentColor'}
              fill={entry.favorite ? '#F59E0B' : 'none'}
            />
          </button>
        </div>

        <div className="detail-body">
          <div>
            <div className="field-label">账号 / 用户名</div>
            <div className="field-box">
              <span className="field-value mono">{entry.username || '—'}</span>
              <div className="field-actions">
                <button
                  type="button"
                  className="icon-square-btn accent-tint"
                  title="复制账号"
                  disabled={!entry.username}
                  onClick={() => handleCopy('username', entry.username, '账号 / 用户名')}
                >
                  {copiedField === 'username' ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="field-label">密码</div>
            <div className="field-box">
              <span
                className={`field-value mono ${showPassword ? '' : 'field-value-masked'}`}
              >
                {showPassword ? entry.password : maskedDots}
              </span>
              <div className="field-actions">
                <button
                  type="button"
                  className="icon-square-btn accent-tint"
                  title={showPassword ? '隐藏密码' : '显示明文密码'}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button
                  type="button"
                  className="icon-square-btn accent-tint"
                  title="复制密码"
                  onClick={() => handleCopy('password', entry.password, '密码', true)}
                >
                  {copiedField === 'password' ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          </div>

          {safeUrl && (
            <div className="field-box">
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="url-link mono"
              >
                <ExternalLink size={14} style={{ flexShrink: 0 }} />
                <span>{entry.url}</span>
              </a>
              <div className="field-actions">
                <button
                  type="button"
                  className="icon-square-btn"
                  title="复制网址"
                  onClick={() => handleCopy('url', safeUrl, '网址')}
                >
                  {copiedField === 'url' ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          )}

          <div className="strength-detail-card">
            <div>
              <div className="field-label" style={{ marginBottom: 2 }}>
                密码强度
              </div>
              <div className="strength-detail-rating">{analysis.label}</div>
            </div>
            <div className="strength-detail-right">
              <StrengthMeter analysis={analysis} mode="bars-only" />
              <div className="entropy-text mono">约 {analysis.entropyBits} 位熵</div>
            </div>
          </div>

          <div className="notes-card">
            <div className="field-label" style={{ marginBottom: 2 }}>
              备注
            </div>
            <div
              className="notes-content"
              style={!entry.notes ? { color: 'var(--text-muted)' } : undefined}
            >
              {entry.notes || '暂无备注'}
            </div>
          </div>

          <div className="meta-dates mono">
            <span>更新于 {formatChineseDate(entry.updatedAt)}</span>
            <span>创建于 {formatChineseDate(entry.createdAt)}</span>
          </div>
        </div>

        <div className="detail-footer">
          {confirmDelete ? (
            <>
              <button
                type="button"
                className="btn btn-danger btn-flex"
                onClick={() => {
                  onDelete(entry.id);
                  setConfirmDelete(false);
                }}
              >
                <Trash2 size={14} />
                <span>确认永久删除</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmDelete(false)}
              >
                取消
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-primary btn-flex"
                onClick={() => handleCopy('footer-pwd', entry.password, '密码', true)}
              >
                {copiedField === 'footer-pwd' ? <Check size={15} /> : <Copy size={15} />}
                <span>{copiedField === 'footer-pwd' ? '已复制密码' : '复制密码'}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onEdit(entry)}
              >
                <Pencil size={14} />
                <span>编辑</span>
              </button>

              <button
                type="button"
                className="btn btn-danger-icon"
                title="删除此账号"
                aria-label="删除此账号"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={15} />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
};
