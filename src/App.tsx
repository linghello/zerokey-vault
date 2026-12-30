import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NavSection, SortMode, VaultEntry, VaultSettings } from './types';
import {
  analyzePasswordStrength,
  generatePassword,
  runSecurityAudit,
} from './utils/password';
import {
  createSeedEntries,
  disableMasterPasswordStorage,
  generateId,
  isVaultLockedByMasterPassword,
  loadPlainEntries,
  loadSettings,
  saveEncryptedEntries,
  savePlainEntries,
  saveSettings,
  unlockEncryptedEntries,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { EntryList } from './components/EntryList';
import { EntryDetail } from './components/EntryDetail';
import { EntryModal } from './components/EntryModal';
import { PasswordGeneratorPanel } from './components/PasswordGeneratorPanel';
import { SecurityAuditView } from './components/SecurityAuditView';
import { ImportBackupView } from './components/ImportBackupView';
import { SettingsView } from './components/SettingsView';
import { LockScreen } from './components/LockScreen';
import { Toast, ToastMessage } from './components/Toast';

export const App: React.FC = () => {
  const [settings, setSettings] = useState<VaultSettings>(() => loadSettings());
  const [locked, setLocked] = useState<boolean>(() => isVaultLockedByMasterPassword());
  const [masterPassword, setMasterPassword] = useState<string | null>(null);
  const [entries, setEntries] = useState<VaultEntry[]>(() =>
    isVaultLockedByMasterPassword() ? [] : loadPlainEntries()
  );

  const [nav, setNav] = useState<NavSection>({ type: 'all' });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('updated-desc');
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const initial = isVaultLockedByMasterPassword() ? [] : loadPlainEntries();
    return initial[0]?.id ?? null;
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileShowingDetail, setMobileShowingDetail] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<VaultEntry | null>(null);
  const [prefillPassword, setPrefillPassword] = useState<string | undefined>(undefined);

  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const clipTimerRef = useRef<number | null>(null);

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', settings.theme === 'dark' ? '#111214' : '#f2f4f8');
    }
    saveSettings(settings);
  }, [settings]);

  // Global Ctrl+K / Cmd+K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (nav.type === 'audit' || nav.type === 'backup' || nav.type === 'settings' || nav.type === 'generator') {
          setNav({ type: 'all' });
        }
        window.setTimeout(() => searchInputRef.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nav.type]);

  // Auto-lock on idle when master password is enabled
  useEffect(() => {
    if (!masterPassword || settings.autoLockMinutes <= 0 || locked) return;
    let timeoutId: number;
    const resetTimer = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        setLocked(true);
        setMasterPassword(null);
        setEntries([]);
      }, settings.autoLockMinutes * 60 * 1000);
    };

    const events = ['mousemove', 'keydown', 'click', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      window.clearTimeout(timeoutId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [masterPassword, settings.autoLockMinutes, locked]);

  const notify = useCallback((text: string, tone: 'info' | 'danger' = 'info') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const persistEntries = useCallback(
    async (nextEntries: VaultEntry[]) => {
      setEntries(nextEntries);
      if (masterPassword) {
        await saveEncryptedEntries(nextEntries, masterPassword);
      } else {
        savePlainEntries(nextEntries);
      }
    },
    [masterPassword]
  );

  const copyToClipboard = useCallback(
    async (value: string, label: string, isSecret = false) => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const ta = document.createElement('textarea');
          ta.value = value;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }

        if (isSecret && settings.clipboardClearSeconds > 0) {
          notify(`已复制${label}（${settings.clipboardClearSeconds} 秒后自动清空剪贴板）`);
          if (clipTimerRef.current) window.clearTimeout(clipTimerRef.current);
          clipTimerRef.current = window.setTimeout(() => {
            navigator.clipboard?.writeText('').catch(() => undefined);
          }, settings.clipboardClearSeconds * 1000);
        } else {
          notify(`已复制${label}`);
        }
      } catch {
        notify('复制失败，请手动选择复制', 'danger');
      }
    },
    [notify, settings.clipboardClearSeconds]
  );

  const audit = useMemo(() => runSecurityAudit(entries), [entries]);

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) {
      map.set(e.category, (map.get(e.category) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
  }, [entries]);

  const favoriteCount = useMemo(() => entries.filter((e) => e.favorite).length, [entries]);

  const filteredEntries = useMemo(() => {
    let list = [...entries];
    if (nav.type === 'favorites') {
      list = list.filter((e) => e.favorite);
    } else if (nav.type === 'category') {
      list = list.filter((e) => e.category === nav.category);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.username.toLowerCase().includes(q) ||
          e.url.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.notes.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      switch (sortMode) {
        case 'created-desc':
          return b.createdAt.localeCompare(a.createdAt);
        case 'title-asc':
          return a.title.localeCompare(b.title, 'zh-CN');
        case 'strength-asc':
          return (
            analyzePasswordStrength(a.password).entropyBits -
            analyzePasswordStrength(b.password).entropyBits
          );
        case 'strength-desc':
          return (
            analyzePasswordStrength(b.password).entropyBits -
            analyzePasswordStrength(a.password).entropyBits
          );
        case 'updated-desc':
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });

    return list;
  }, [entries, nav, searchQuery, sortMode]);

  const selectedEntry = useMemo(() => {
    if (!filteredEntries.length) return null;
    return filteredEntries.find((e) => e.id === selectedId) ?? filteredEntries[0];
  }, [filteredEntries, selectedId]);

  useEffect(() => {
    if (selectedEntry && selectedEntry.id !== selectedId) {
      setSelectedId(selectedEntry.id);
    }
  }, [selectedEntry, selectedId]);

  const handleSaveEntry = async (
    data: Omit<VaultEntry, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      const next = entries.map((e) =>
        e.id === existingId ? { ...e, ...data, updatedAt: now } : e
      );
      await persistEntries(next);
      setSelectedId(existingId);
      notify(`已更新「${data.title}」`);
    } else {
      const created: VaultEntry = {
        ...data,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
      };
      const next = [created, ...entries];
      await persistEntries(next);
      setSelectedId(created.id);
      if (nav.type === 'audit' || nav.type === 'backup' || nav.type === 'settings' || nav.type === 'generator') {
        setNav({ type: 'all' });
      }
      notify(`已保存「${created.title}」到本地密码库`);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    const target = entries.find((e) => e.id === id);
    const next = entries.filter((e) => e.id !== id);
    await persistEntries(next);
    setMobileShowingDetail(false);
    if (target) notify(`已删除「${target.title}」`);
  };

  const handleToggleFavorite = async (id: string) => {
    const next = entries.map((e) => (e.id === id ? { ...e, favorite: !e.favorite } : e));
    await persistEntries(next);
  };

  const handleQuickUpgradePassword = async (entry: VaultEntry) => {
    const strongPwd = generatePassword({
      ...settings.defaultGenerator,
      length: Math.max(20, settings.defaultGenerator.length),
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
    });
    const now = new Date().toISOString();
    const next = entries.map((e) =>
      e.id === entry.id ? { ...e, password: strongPwd, updatedAt: now } : e
    );
    await persistEntries(next);
    await copyToClipboard(strongPwd, `「${entry.title}」的新强密码`, true);
  };

  const handleImportEntries = async (imported: VaultEntry[], mode: 'merge' | 'replace') => {
    if (mode === 'replace') {
      await persistEntries(imported);
      setSelectedId(imported[0]?.id ?? null);
      setNav({ type: 'all' });
      notify(`已覆盖导入 ${imported.length} 个账号`);
      return;
    }

    const existingKeys = new Set(
      entries.map((e) => `${e.title.toLowerCase()}|${e.username.toLowerCase()}|${e.password}`)
    );
    const uniqueNew = imported.filter(
      (e) => !existingKeys.has(`${e.title.toLowerCase()}|${e.username.toLowerCase()}|${e.password}`)
    );
    const next = [...uniqueNew, ...entries];
    await persistEntries(next);
    if (uniqueNew[0]) setSelectedId(uniqueNew[0].id);
    setNav({ type: 'all' });
    notify(`合并导入成功：新增 ${uniqueNew.length} 条（跳过重复 ${imported.length - uniqueNew.length} 条）`);
  };

  const handleUnlock = async (pwd: string): Promise<boolean> => {
    try {
      const unlocked = await unlockEncryptedEntries(pwd);
      setEntries(unlocked);
      setMasterPassword(pwd);
      setLocked(false);
      setSelectedId(unlocked[0]?.id ?? null);
      return true;
    } catch {
      return false;
    }
  };

  if (locked) {
    return (
      <>
        <LockScreen onUnlock={handleUnlock} />
        <Toast toast={toast} />
      </>
    );
  }

  const isVaultListView =
    nav.type === 'all' || nav.type === 'favorites' || nav.type === 'category';

  return (
    <div className="app-shell">
      <Sidebar
        nav={nav}
        onSelectNav={(next) => {
          setNav(next);
          setMobileShowingDetail(false);
        }}
        onNewEntry={() => {
          setEditingEntry(null);
          setPrefillPassword(undefined);
          setModalOpen(true);
        }}
        totalCount={entries.length}
        favoriteCount={favoriteCount}
        issueCount={audit.issueCount}
        categories={categories}
        theme={settings.theme}
        onToggleTheme={() =>
          setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
        }
        masterPasswordEnabled={Boolean(masterPassword)}
        onLockNow={() => {
          setLocked(true);
          setMasterPassword(null);
          setEntries([]);
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-area">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (!isVaultListView && q.trim()) {
              setNav({ type: 'all' });
            }
          }}
          sortMode={sortMode}
          onSortChange={setSortMode}
          searchInputRef={searchInputRef}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {isVaultListView && (
          <main className="workspace">
            <EntryList
              nav={nav}
              entries={filteredEntries}
              totalCount={entries.length}
              strongCount={audit.strongCount}
              issueCount={audit.issueCount}
              selectedId={selectedEntry?.id ?? null}
              copiedId={copiedRowId}
              searchQuery={searchQuery}
              onSelectEntry={(id) => {
                setSelectedId(id);
                setMobileShowingDetail(true);
              }}
              onQuickCopy={(entry) => {
                copyToClipboard(entry.password, `「${entry.title}」的密码`, true);
                setCopiedRowId(entry.id);
                window.setTimeout(() => {
                  setCopiedRowId((prev) => (prev === entry.id ? null : prev));
                }, 1400);
              }}
              onOpenAudit={() => {
                setNav({ type: 'audit' });
                setMobileShowingDetail(false);
              }}
              onNewEntry={() => {
                setEditingEntry(null);
                setPrefillPassword(undefined);
                setModalOpen(true);
              }}
              mobileHidden={mobileShowingDetail}
            />

            <EntryDetail
              entry={selectedEntry}
              onToggleFavorite={handleToggleFavorite}
              onCopyText={copyToClipboard}
              onEdit={(entry) => {
                setEditingEntry(entry);
                setPrefillPassword(undefined);
                setModalOpen(true);
              }}
              onDelete={handleDeleteEntry}
              mobileHidden={!mobileShowingDetail}
              onMobileBack={() => setMobileShowingDetail(false)}
            />
          </main>
        )}

        {nav.type === 'audit' && (
          <SecurityAuditView
            audit={audit}
            totalCount={entries.length}
            onEditEntry={(entry) => {
              setEditingEntry(entry);
              setPrefillPassword(undefined);
              setModalOpen(true);
            }}
            onQuickUpgradePassword={handleQuickUpgradePassword}
          />
        )}

        {nav.type === 'generator' && (
          <div className="single-page-workspace">
            <div className="page-container">
              <div className="page-eyebrow">
                <span className="eyebrow-sq" />
                <span>纯本地 CSPRNG 加密随机引擎</span>
              </div>
              <h1 className="page-title">
                <span>随机</span>
                <span className="page-title-accent">密码生成器</span>
              </h1>
              <p className="page-subtitle">
                基于浏览器原生加密安全随机数生成器，支持 8 - 64 位长度及大小写、数字、特殊符号自由组合。
              </p>

              <div className="panel-card" style={{ padding: 0, border: 'none', background: 'transparent' }}>
                <PasswordGeneratorPanel
                  initialOptions={settings.defaultGenerator}
                  onCopy={(pwd) => copyToClipboard(pwd, '生成的随机密码', true)}
                  onSaveAsNew={(pwd) => {
                    setEditingEntry(null);
                    setPrefillPassword(pwd);
                    setModalOpen(true);
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {nav.type === 'backup' && (
          <ImportBackupView
            entries={entries}
            onImportEntries={handleImportEntries}
            onNotify={notify}
          />
        )}

        {nav.type === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={setSettings}
            masterPasswordEnabled={Boolean(masterPassword)}
            onEnableMasterPassword={async (pwd) => {
              await saveEncryptedEntries(entries, pwd);
              setMasterPassword(pwd);
              notify('已启用本地 AES-256-GCM 主密码加密保护');
            }}
            onDisableMasterPassword={() => {
              disableMasterPasswordStorage(entries);
              setMasterPassword(null);
              notify('已关闭主密码锁，密码库已切换为免密直开');
            }}
            onLockNow={() => {
              setLocked(true);
              setMasterPassword(null);
              setEntries([]);
            }}
            onResetSeed={async () => {
              const seed = createSeedEntries();
              await persistEntries(seed);
              setSelectedId(seed[0].id);
              setNav({ type: 'all' });
              notify('已恢复 6 条默认示例数据');
            }}
            onClearAll={async () => {
              await persistEntries([]);
              setSelectedId(null);
              setNav({ type: 'all' });
              notify('已清空本机全部密码条目');
            }}
            onNotify={notify}
          />
        )}
      </div>

      <EntryModal
        open={modalOpen}
        editingEntry={editingEntry}
        prefillPassword={prefillPassword}
        existingCategories={categories.map((c) => c.name)}
        defaultGenerator={settings.defaultGenerator}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveEntry}
      />

      <Toast toast={toast} />
    </div>
  );
};

export default App;
