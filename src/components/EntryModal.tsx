import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, RefreshCw, Star, Wand2, X } from 'lucide-react';
import { AccentTone, GeneratorOptions, IconKey, VaultEntry } from '../types';
import { ACCENT_OPTIONS, ICON_OPTIONS, suggestIconAndAccent } from '../utils/icons';
import { analyzePasswordStrength, generatePassword } from '../utils/password';
import { IconTile } from './IconTile';
import { PasswordGeneratorPanel } from './PasswordGeneratorPanel';
import { StrengthMeter } from './StrengthMeter';

interface EntryModalProps {
  open: boolean;
  editingEntry: VaultEntry | null;
  prefillPassword?: string;
  existingCategories: string[];
  defaultGenerator: GeneratorOptions;
  onClose: () => void;
  onSave: (data: Omit<VaultEntry, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => void;
}

const DEFAULT_CATEGORIES = ['工作', '金融', '设计', '娱乐', '生活', '社交'];

export const EntryModal: React.FC<EntryModalProps> = ({
  open,
  editingEntry,
  prefillPassword,
  existingCategories,
  defaultGenerator,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('工作');
  const [customCategory, setCustomCategory] = useState('');
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [notes, setNotes] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [icon, setIcon] = useState<IconKey>('key');
  const [accent, setAccent] = useState<AccentTone>('green');
  const [iconManual, setIconManual] = useState(false);
  const [showPwd, setShowPwd] = useState(true);
  const [showGenerator, setShowGenerator] = useState(false);

  const mergedCategories = Array.from(new Set([...existingCategories, ...DEFAULT_CATEGORIES]));

  useEffect(() => {
    if (!open) return;
    if (editingEntry) {
      setTitle(editingEntry.title);
      setUsername(editingEntry.username);
      setPassword(editingEntry.password);
      setUrl(editingEntry.url);
      setCategory(editingEntry.category);
      setCustomCategory('');
      setUseCustomCategory(false);
      setNotes(editingEntry.notes);
      setFavorite(editingEntry.favorite);
      setIcon(editingEntry.icon);
      setAccent(editingEntry.accent);
      setIconManual(true);
      setShowPwd(false);
      setShowGenerator(false);
    } else {
      setTitle('');
      setUsername('');
      setPassword(prefillPassword || generatePassword(defaultGenerator));
      setUrl('');
      setCategory(mergedCategories[0] || '工作');
      setCustomCategory('');
      setUseCustomCategory(false);
      setNotes('');
      setFavorite(false);
      setIcon('key');
      setAccent('green');
      setIconManual(false);
      setShowPwd(true);
      setShowGenerator(false);
    }
  }, [open, editingEntry, prefillPassword]);

  if (!open) return null;

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!iconManual) {
      const s = suggestIconAndAccent(val, useCustomCategory ? customCategory : category);
      setIcon(s.icon);
      setAccent(s.accent);
    }
  };

  const analysis = analyzePasswordStrength(password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim();
    const finalCategory = (useCustomCategory ? customCategory : category).trim() || '未分类';
    if (!finalTitle || !password) return;
    onSave(
      {
        title: finalTitle,
        username: username.trim(),
        password,
        url: url.trim(),
        category: finalCategory,
        notes: notes.trim(),
        favorite,
        icon,
        accent,
      },
      editingEntry?.id
    );
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            <span className="eyebrow-sq accent" />
            <span>{editingEntry ? '编辑密码条目' : '新建密码条目'}</span>
          </h3>
          <button type="button" className="icon-square-btn" onClick={onClose} aria-label="关闭">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="field-label" style={{ marginBottom: 0 }}>
                  名称 / 站点 *
                </label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="例如：GitHub、招商银行、Steam"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="field-label" style={{ marginBottom: 0 }}>
                  分类
                </label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {useCustomCategory ? (
                    <input
                      type="text"
                      className="form-input"
                      placeholder="输入新分类名称"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                    />
                  ) : (
                    <select
                      className="form-select"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {mergedCategories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0 10px', height: 39, fontSize: 12 }}
                    onClick={() => setUseCustomCategory((v) => !v)}
                  >
                    {useCustomCategory ? '选择已有' : '+ 新分类'}
                  </button>
                </div>
              </div>

              <div className="form-group full">
                <label className="field-label" style={{ marginBottom: 0 }}>
                  账号 / 用户名 / 邮箱 / 卡号
                </label>
                <input
                  type="text"
                  className="form-input mono"
                  placeholder="例如：name@example.com 或 手机号"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="form-group full">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <label className="field-label" style={{ marginBottom: 0 }}>
                    密码 *
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {analysis.label} · 约 {analysis.entropyBits} 位熵
                    </span>
                    <StrengthMeter analysis={analysis} mode="bars-only" />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    className="form-input mono"
                    placeholder="输入密码或点击右侧一键生成"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="icon-square-btn"
                    style={{ height: 39, width: 39 }}
                    title={showPwd ? '隐藏密码' : '显示密码'}
                    onClick={() => setShowPwd((v) => !v)}
                  >
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button
                    type="button"
                    className="icon-square-btn accent-tint"
                    style={{ height: 39, width: 39 }}
                    title="快速生成随机强密码"
                    onClick={() => setPassword(generatePassword(defaultGenerator))}
                  >
                    <RefreshCw size={15} />
                  </button>
                  <button
                    type="button"
                    className={`btn ${showGenerator ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ height: 39, padding: '0 12px', fontSize: 12.5 }}
                    onClick={() => setShowGenerator((v) => !v)}
                  >
                    <Wand2 size={14} />
                    <span>高级生成</span>
                  </button>
                </div>
              </div>

              {showGenerator && (
                <div className="form-group full">
                  <PasswordGeneratorPanel
                    initialOptions={defaultGenerator}
                    compact
                    onApply={(pwd) => {
                      setPassword(pwd);
                      setShowPwd(true);
                      setShowGenerator(false);
                    }}
                  />
                </div>
              )}

              <div className="form-group full">
                <label className="field-label" style={{ marginBottom: 0 }}>
                  网址（选填）
                </label>
                <input
                  type="text"
                  className="form-input mono"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>

              <div className="form-group full">
                <label className="field-label" style={{ marginBottom: 0 }}>
                  备注（选填）
                </label>
                <textarea
                  className="form-textarea"
                  placeholder="安全问题、恢复码说明或用途备注..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="form-group full">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 6,
                  }}
                >
                  <span className="field-label" style={{ marginBottom: 0 }}>
                    图标与色标
                  </span>
                  <button
                    type="button"
                    className={`toggle-chip ${favorite ? 'active' : ''}`}
                    style={{ padding: '5px 10px', gap: 6, fontSize: 12 }}
                    onClick={() => setFavorite((f) => !f)}
                  >
                    <Star
                      size={13}
                      color={favorite ? '#F59E0B' : 'currentColor'}
                      fill={favorite ? '#F59E0B' : 'none'}
                    />
                    <span>{favorite ? '已收藏' : '加入收藏夹'}</span>
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                  {ACCENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setAccent(opt.key);
                        setIconManual(true);
                      }}
                      style={{
                        padding: '4px 10px',
                        fontSize: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        background: accent === opt.key ? 'var(--accent-bg)' : 'var(--bg-recessed)',
                        border: `1px solid ${
                          accent === opt.key ? 'var(--accent-border)' : 'var(--border-default)'
                        }`,
                      }}
                    >
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          background: opt.color,
                          display: 'inline-block',
                        }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {ICON_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      title={opt.label}
                      onClick={() => {
                        setIcon(opt.key);
                        setIconManual(true);
                      }}
                      style={{
                        outline:
                          icon === opt.key ? '2px solid var(--accent-soft)' : 'none',
                        outlineOffset: 1,
                      }}
                    >
                      <IconTile icon={opt.key} tone={accent} size="sm" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="btn btn-primary">
              {editingEntry ? '保存修改' : '保存到本地密码库'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
