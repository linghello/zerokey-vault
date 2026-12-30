export type IconKey =
  | 'key'
  | 'gamepad'
  | 'pen'
  | 'file-text'
  | 'landmark'
  | 'code'
  | 'shield'
  | 'globe'
  | 'mail'
  | 'server'
  | 'shopping-bag'
  | 'message-square'
  | 'credit-card'
  | 'lock';

export type AccentTone = 'green' | 'blue' | 'amber' | 'purple' | 'red' | 'cyan';

export interface VaultEntry {
  id: string;
  title: string;
  username: string;
  password: string;
  url: string;
  category: string;
  notes: string;
  favorite: boolean;
  icon: IconKey;
  accent: AccentTone;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export type StrengthLevel = 'weak' | 'medium' | 'strong' | 'very-strong';

export interface StrengthAnalysis {
  level: StrengthLevel;
  label: '弱' | '中' | '强' | '极强';
  segments: 1 | 2 | 3 | 4;
  entropyBits: number;
  score: number; // 0-100
  color: string;
}

export interface GeneratorOptions {
  length: number; // 8 - 64
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export type SortMode =
  | 'updated-desc'
  | 'created-desc'
  | 'title-asc'
  | 'strength-asc'
  | 'strength-desc';

export type NavSection =
  | { type: 'all' }
  | { type: 'favorites' }
  | { type: 'audit' }
  | { type: 'category'; category: string }
  | { type: 'generator' }
  | { type: 'backup' }
  | { type: 'settings' };

export type ThemeMode = 'dark' | 'light';

export interface VaultSettings {
  theme: ThemeMode;
  clipboardClearSeconds: number; // 0 = off, 15, 30, 60
  autoLockMinutes: number; // 0 = never, 1, 5, 15
  defaultGenerator: GeneratorOptions;
}

export interface PlainBackupPayload {
  app: 'zerokey-vault';
  version: 1;
  encrypted: false;
  exportedAt: string;
  entries: VaultEntry[];
}

export interface EncryptedBackupPayload {
  app: 'zerokey-vault';
  version: 1;
  encrypted: true;
  exportedAt: string;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  cipher: 'AES-256-GCM';
  salt: string;
  iv: string;
  ciphertext: string;
}

export type VaultBackupPayload = PlainBackupPayload | EncryptedBackupPayload;
