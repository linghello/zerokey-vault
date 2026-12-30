import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface LockScreenProps {
  onUnlock: (password: string) => Promise<boolean>;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError('');
    const ok = await onUnlock(password);
    setLoading(false);
    if (!ok) {
      setError('主密码不正确，无法解密本地密码库');
    }
  };

  return (
    <div className="lock-screen">
      <div className="lock-card">
        <div className="brand-row" style={{ marginBottom: 20 }}>
          <div className="brand-logo-box">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="9.5" r="3.6" stroke="currentColor" strokeWidth="1.9" />
              <path d="M12 13.1V19" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square" />
            </svg>
          </div>
          <div>
            <div className="brand-title">零钥</div>
            <div className="brand-subtitle">AES-256-GCM 本地加密密码库已锁定</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="field-label" style={{ marginBottom: 0 }}>
              请输入主密码解锁
            </label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-input mono"
                placeholder="输入主密码..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
              <button
                type="button"
                className="icon-square-btn"
                style={{ width: 39, height: 39 }}
                onClick={() => setShowPwd((v) => !v)}
              >
                {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              style={{
                padding: '9px 12px',
                background: 'var(--tile-red-bg)',
                border: '1px solid var(--danger)',
                color: 'var(--danger)',
                fontSize: 12.5,
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Lock size={14} />
            <span>{loading ? '正在解密...' : '解锁密码库'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
