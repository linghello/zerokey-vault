import { VaultEntry, VaultSettings } from '../types';
import { decryptJson, EncryptedBlob, encryptJson } from './crypto';

const STORAGE_ENTRIES_KEY = 'zerokey_vault_entries_v1';
const STORAGE_ENCRYPTED_KEY = 'zerokey_vault_encrypted_v1';
const STORAGE_SETTINGS_KEY = 'zerokey_vault_settings_v1';

export const DEFAULT_SETTINGS: VaultSettings = {
  theme: 'dark',
  clipboardClearSeconds: 30,
  autoLockMinutes: 0,
  defaultGenerator: {
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  },
};

export function createSeedEntries(): VaultEntry[] {
  return [
    {
      id: 'seed-import-test',
      title: '导入测试',
      username: 'imp@example.com',
      // 13 chars with upper+lower+digit+symbol => 13 * log2(94) ≈ 85 bits entropy ("强")
      password: 'K9#mP4$vL2@xR',
      url: 'https://example.com',
      category: '回归',
      notes: '来自导入',
      favorite: false,
      icon: 'key',
      accent: 'green',
      createdAt: '2026-12-23T09:10:00.000Z',
      updatedAt: '2026-12-23T09:10:00.000Z',
    },
    {
      id: 'seed-steam',
      title: 'Steam',
      username: 'zerokey_2019',
      // Intentionally weak password so Security Audit shows 01 待处理, matching reference screenshot
      password: 'steam123',
      url: 'https://store.steampowered.com',
      category: '娱乐',
      notes: '游戏库主账号，建议尽快更换为高强度随机密码',
      favorite: false,
      icon: 'gamepad',
      accent: 'amber',
      createdAt: '2026-12-18T14:20:00.000Z',
      updatedAt: '2026-12-22T18:45:00.000Z',
    },
    {
      id: 'seed-figma',
      title: 'Figma',
      username: 'demo@zerokey.local',
      password: 'Fg#8vN2$kQ7!wZ4@mR9p',
      url: 'https://www.figma.com',
      category: '设计',
      notes: '团队设计稿与组件库工作区',
      favorite: true,
      icon: 'pen',
      accent: 'purple',
      createdAt: '2026-12-12T10:00:00.000Z',
      updatedAt: '2026-12-21T16:30:00.000Z',
    },
    {
      id: 'seed-notion',
      title: 'Notion',
      username: 'demo@zerokey.local',
      password: 'Nt$6xL9#cV3%hB8&jK2q',
      url: 'https://www.notion.so',
      category: '工作',
      notes: '个人知识库与项目排期文档',
      favorite: false,
      icon: 'file-text',
      accent: 'green',
      createdAt: '2026-12-10T08:30:00.000Z',
      updatedAt: '2026-12-20T11:15:00.000Z',
    },
    {
      id: 'seed-cmb',
      title: '招商银行',
      username: '6225 **** 8891',
      password: 'Cm!4rT7@yU9#pD2$wS6n',
      url: 'https://www.cmbchina.com',
      category: '金融',
      notes: '一卡通网银登录查询密码',
      favorite: false,
      icon: 'landmark',
      accent: 'blue',
      createdAt: '2026-12-05T09:00:00.000Z',
      updatedAt: '2026-12-19T13:05:00.000Z',
    },
    {
      id: 'seed-github',
      title: 'GitHub',
      username: 'dev@zerokey.dev',
      password: 'Gh@9zX3!vM6#qW8$tY5k',
      url: 'https://github.com',
      category: '工作',
      notes: '开源仓库与 SSH 密钥管理账号（已开启 2FA）',
      favorite: true,
      icon: 'code',
      accent: 'green',
      createdAt: '2026-12-01T11:00:00.000Z',
      updatedAt: '2026-12-18T09:40:00.000Z',
    },
  ];
}

export function isVaultLockedByMasterPassword(): boolean {
  return Boolean(localStorage.getItem(STORAGE_ENCRYPTED_KEY));
}

export function loadPlainEntries(): VaultEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_ENTRIES_KEY);
    if (!raw) {
      const seed = createSeedEntries();
      localStorage.setItem(STORAGE_ENTRIES_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return createSeedEntries();
  } catch {
    return createSeedEntries();
  }
}

export function savePlainEntries(entries: VaultEntry[]): void {
  localStorage.setItem(STORAGE_ENTRIES_KEY, JSON.stringify(entries));
  localStorage.removeItem(STORAGE_ENCRYPTED_KEY);
}

export async function saveEncryptedEntries(
  entries: VaultEntry[],
  masterPassword: string
): Promise<void> {
  const blob = await encryptJson(entries, masterPassword);
  localStorage.setItem(STORAGE_ENCRYPTED_KEY, JSON.stringify(blob));
  localStorage.removeItem(STORAGE_ENTRIES_KEY);
}

export async function unlockEncryptedEntries(masterPassword: string): Promise<VaultEntry[]> {
  const raw = localStorage.getItem(STORAGE_ENCRYPTED_KEY);
  if (!raw) {
    return loadPlainEntries();
  }
  const blob = JSON.parse(raw) as EncryptedBlob;
  return decryptJson<VaultEntry[]>(blob, masterPassword);
}

export function disableMasterPasswordStorage(entries: VaultEntry[]): void {
  localStorage.setItem(STORAGE_ENTRIES_KEY, JSON.stringify(entries));
  localStorage.removeItem(STORAGE_ENCRYPTED_KEY);
}

export function loadSettings(): VaultSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<VaultSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      defaultGenerator: {
        ...DEFAULT_SETTINGS.defaultGenerator,
        ...(parsed.defaultGenerator ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: VaultSettings): void {
  localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
}

export function generateId(): string {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `zk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
