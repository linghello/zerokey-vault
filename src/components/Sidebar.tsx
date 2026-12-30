import React from 'react';
import {
  Database,
  LayoutGrid,
  Lock,
  Moon,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Sun,
  Wand2,
} from 'lucide-react';
import { NavSection, ThemeMode } from '../types';

interface SidebarProps {
  nav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  onNewEntry: () => void;
  totalCount: number;
  favoriteCount: number;
  issueCount: number;
  categories: { name: string; count: number }[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  masterPasswordEnabled: boolean;
  onLockNow: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export const Sidebar: React.FC<SidebarProps> = ({
  nav,
  onSelectNav,
  onNewEntry,
  totalCount,
  favoriteCount,
  issueCount,
  categories,
  theme,
  onToggleTheme,
  masterPasswordEnabled,
  onLockNow,
  mobileOpen,
  onCloseMobile,
}) => {
  const selectAndClose = (next: NavSection) => {
    onSelectNav(next);
    onCloseMobile();
  };

  return (
    <>
      <div
        className={`mobile-drawer-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
      />
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-top">
          <div className="brand-row">
            <div className="brand-logo-box" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="9.5" r="3.6" stroke="currentColor" strokeWidth="1.9" />
                <path d="M12 13.1V19" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square" />
              </svg>
            </div>
            <div>
              <div className="brand-title">零钥</div>
              <div className="brand-subtitle">本地密码库</div>
            </div>
          </div>

          <button
            type="button"
            className="btn-new-entry"
            onClick={() => {
              onCloseMobile();
              onNewEntry();
            }}
          >
            <Plus size={16} strokeWidth={2.4} />
            <span>新建密码</span>
          </button>
        </div>

        <div className="sidebar-scroll">
          <div className="sidebar-section">
            <div className="sidebar-section-header">密码库</div>

            <button
              type="button"
              className={`nav-item ${nav.type === 'all' ? 'active' : ''}`}
              onClick={() => selectAndClose({ type: 'all' })}
            >
              <span className="nav-item-left">
                <LayoutGrid size={15} />
                <span className="nav-item-label">全部密码</span>
              </span>
              <span className="nav-badge mono">{pad2(totalCount)}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${nav.type === 'favorites' ? 'active' : ''}`}
              onClick={() => selectAndClose({ type: 'favorites' })}
            >
              <span className="nav-item-left">
                <Star size={15} />
                <span className="nav-item-label">收藏夹</span>
              </span>
              <span className="nav-badge mono">{pad2(favoriteCount)}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${nav.type === 'audit' ? 'active' : ''}`}
              onClick={() => selectAndClose({ type: 'audit' })}
            >
              <span className="nav-item-left">
                <ShieldCheck size={15} />
                <span className="nav-item-label">安全检查</span>
              </span>
              <span className={`nav-badge mono ${issueCount > 0 ? 'danger' : ''}`}>
                {pad2(issueCount)}
              </span>
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-header">分类</div>
            {categories.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '4px 10px' }}>
                暂无分类
              </div>
            ) : (
              categories.map((cat) => {
                const isActive = nav.type === 'category' && nav.category === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    className={`cat-item ${isActive ? 'active' : ''}`}
                    onClick={() => selectAndClose({ type: 'category', category: cat.name })}
                  >
                    <span className="nav-item-left">
                      <span className="cat-square" />
                      <span className="nav-item-label">{cat.name}</span>
                    </span>
                    <span className="cat-count mono">{pad2(cat.count)}</span>
                  </button>
                );
              })
            )}
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-header">更多</div>

            <button
              type="button"
              className={`nav-item ${nav.type === 'generator' ? 'active' : ''}`}
              onClick={() => selectAndClose({ type: 'generator' })}
            >
              <span className="nav-item-left">
                <Wand2 size={15} />
                <span className="nav-item-label">密码生成器</span>
              </span>
            </button>

            <button
              type="button"
              className={`nav-item ${nav.type === 'backup' ? 'active' : ''}`}
              onClick={() => selectAndClose({ type: 'backup' })}
            >
              <span className="nav-item-left">
                <Database size={15} />
                <span className="nav-item-label">导入与备份</span>
              </span>
            </button>

            <button
              type="button"
              className={`nav-item ${nav.type === 'settings' ? 'active' : ''}`}
              onClick={() => selectAndClose({ type: 'settings' })}
            >
              <span className="nav-item-left">
                <SlidersHorizontal size={15} />
                <span className="nav-item-label">设置</span>
              </span>
            </button>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="local-badge" title="所有密码数据仅存储在当前设备本地，无任何网络上传">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 22s7-4 7-10V5l-7-3-7 3v7c0 6 7 10 7 10z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle cx="12" cy="11" r="2" fill="currentColor" />
            </svg>
            <span>只保存在这台设备</span>
          </div>

          <div className="sidebar-footer-actions">
            {masterPasswordEnabled && (
              <button
                type="button"
                className="icon-square-btn"
                title="立即锁定密码库"
                onClick={onLockNow}
              >
                <Lock size={14} />
              </button>
            )}
            <button
              type="button"
              className="icon-square-btn"
              title={theme === 'dark' ? '切换浅色外观' : '切换深色外观'}
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
