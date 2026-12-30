import React, { useState } from 'react';
import { Lock, Moon, RotateCcw, Shield, Sun, Trash2, Unlock } from 'lucide-react';
import { VaultSettings } from '../types';
import { isCryptoAvailable } from '../utils/crypto';

interface SettingsViewProps {
  settings: VaultSettings;
  onUpdateSettings: (next: VaultSettings) => void;
  masterPasswordEnabled: boolean;
  onEnableMasterPassword: (password: string) => Promise<void>;
  onDisableMasterPassword: () => void;
  onLockNow: () => void;
  onResetSeed: () => void;
  onClearAll: () => void;
  onNotify: (msg: string, tone?: 'info' | 'danger') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  masterPasswordEnabled,
  onEnableMasterPassword,
  onDisableMasterPassword,
  onLockNow,
  onResetSeed,
  onClearAll,
  onNotify,
}) => {
  const [newMasterPwd, setNewMasterPwd] = useState('');
  const [confirmMasterPwd, setConfirmMasterPwd] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSetMaster = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCryptoAvailable()) {
      onNotify('当前环境不支持 Web Crypto 加密接口', 'danger');
      return;
    }
    if (newMasterPwd.length < 4) {
      onNotify('主密码长度不能少于 4 位', 'danger');
      return;
    }
    if (newMasterPwd !== confirmMasterPwd) {
      onNotify('两次输入的主密码不一致', 'danger');
      return;
    }
    await onEnableMasterPassword(newMasterPwd);
    setNewMasterPwd('');
    setConfirmMasterPwd('');
  };

  return (
    <div className="single-page-workspace">
      <div className="page-container">
        <div className="page-eyebrow">
          <span className="eyebrow-sq" />
          <span>安全与偏好</span>
        </div>
        <h1 className="page-title">
          <span>系统</span>
          <span className="page-title-accent">设置</span>
        </h1>
        <p className="page-subtitle">
          纯本地运行架构，零网络后门，所有设置与加密凭据仅留存于本机。
        </p>

        <div className="panel-card">
          <h2 className="panel-card-title">
            <Shield size={16} color="var(--accent-soft)" />
            <span>本地 AES-256-GCM 主密码锁</span>
          </h2>
          <p className="panel-card-desc">
            开启后，密码库将使用 PBKDF2-SHA256 (310,000 次迭代) + AES-256-GCM 加密存储于本机，每次打开需输入主密码解锁。主密码永不落盘且无法找回，请牢记！
          </p>

          {masterPasswordEnabled ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  padding: '12px 14px',
                  background: 'var(--tile-green-bg)',
                  border: '1px solid var(--tile-green-border)',
                  color: 'var(--tile-green-fg)',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                已开启本地 AES-256-GCM 加密保护 — 本地存储无任何明文密码
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={onLockNow}>
                  <Lock size={14} />
                  <span>立即锁定密码库</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onDisableMasterPassword}
                >
                  <Unlock size={14} />
                  <span>关闭主密码锁（切换免密直开）</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSetMaster} className="form-grid">
              <div className="form-group">
                <label className="field-label" style={{ marginBottom: 0 }}>
                  设置主密码
                </label>
                <input
                  type="password"
                  className="form-input mono"
                  placeholder="至少 4 位字符"
                  value={newMasterPwd}
                  onChange={(e) => setNewMasterPwd(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="field-label" style={{ marginBottom: 0 }}>
                  确认主密码
                </label>
                <input
                  type="password"
                  className="form-input mono"
                  placeholder="再次输入主密码"
                  value={confirmMasterPwd}
                  onChange={(e) => setConfirmMasterPwd(e.target.value)}
                />
              </div>
              <div className="form-group full">
                <div>
                  <button type="submit" className="btn btn-primary">
                    <Lock size={14} />
                    <span>开启主密码加密保护</span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        <div className="panel-card">
          <h2 className="panel-card-title">常规与隐私偏好</h2>
          <p className="panel-card-desc">自定义主题外观、剪贴板自动清理以及默认密码生成长度。</p>

          <div className="form-grid">
            <div className="form-group">
              <label className="field-label" style={{ marginBottom: 0 }}>
                外观主题
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className={`toggle-chip ${settings.theme === 'dark' ? 'active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Moon size={14} />
                    <span>深色</span>
                  </span>
                </button>
                <button
                  type="button"
                  className={`toggle-chip ${settings.theme === 'light' ? 'active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Sun size={14} />
                    <span>浅色</span>
                  </span>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="field-label" style={{ marginBottom: 0 }}>
                复制密码后自动清空剪贴板
              </label>
              <select
                className="form-select"
                value={settings.clipboardClearSeconds}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    clipboardClearSeconds: Number(e.target.value),
                  })
                }
              >
                <option value={0}>关闭自动清理</option>
                <option value={15}>15 秒后清空</option>
                <option value={30}>30 秒后清空（推荐）</option>
                <option value={60}>60 秒后清空</option>
              </select>
            </div>

            <div className="form-group">
              <label className="field-label" style={{ marginBottom: 0 }}>
                空闲自动锁定（开启主密码后生效）
              </label>
              <select
                className="form-select"
                value={settings.autoLockMinutes}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    autoLockMinutes: Number(e.target.value),
                  })
                }
              >
                <option value={0}>从不自动锁定</option>
                <option value={1}>空闲 1 分钟后锁定</option>
                <option value={5}>空闲 5 分钟后锁定</option>
                <option value={15}>空闲 15 分钟后锁定</option>
              </select>
            </div>

            <div className="form-group">
              <label className="field-label" style={{ marginBottom: 0 }}>
                默认随机密码长度（8 - 64 位）
              </label>
              <input
                type="number"
                min={8}
                max={64}
                className="form-input mono"
                value={settings.defaultGenerator.length}
                onChange={(e) => {
                  const v = Math.min(64, Math.max(8, Number(e.target.value) || 20));
                  onUpdateSettings({
                    ...settings,
                    defaultGenerator: { ...settings.defaultGenerator, length: v },
                  });
                }}
              />
            </div>
          </div>
        </div>

        <div className="panel-card">
          <h2 className="panel-card-title">本地数据管理</h2>
          <p className="panel-card-desc">
            仅影响当前设备本地存储。清空前建议先前往「导入与备份」导出 JSON 备份文件。
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={onResetSeed}>
              <RotateCcw size={14} />
              <span>恢复默认示例数据</span>
            </button>

            {confirmClear ? (
              <>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                >
                  <Trash2 size={14} />
                  <span>确认清空全部密码条目</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setConfirmClear(false)}
                >
                  取消
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 size={14} />
                <span>清空本机密码库</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
