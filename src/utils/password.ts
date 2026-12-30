import { GeneratorOptions, StrengthAnalysis, VaultEntry } from '../types';

const CHARSETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
};

const AMBIGUOUS_REGEX = /[0O1lI|`'"]/g;

function getRandomInt(max: number): number {
  if (max <= 0) return 0;
  const maxUint = 0xffffffff;
  const limit = maxUint - (maxUint % max);
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    window.crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= limit);
  return val % max;
}

function shuffleChars(chars: string[]): string[] {
  const arr = [...chars];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function generatePassword(options: GeneratorOptions): string {
  const length = Math.min(64, Math.max(8, Math.round(options.length)));

  const activePools: string[] = [];
  const pushPool = (raw: string) => {
    const filtered = options.excludeAmbiguous ? raw.replace(AMBIGUOUS_REGEX, '') : raw;
    if (filtered.length > 0) activePools.push(filtered);
  };

  if (options.uppercase) pushPool(CHARSETS.uppercase);
  if (options.lowercase) pushPool(CHARSETS.lowercase);
  if (options.numbers) pushPool(CHARSETS.numbers);
  if (options.symbols) pushPool(CHARSETS.symbols);

  if (activePools.length === 0) {
    pushPool(CHARSETS.lowercase);
    pushPool(CHARSETS.numbers);
  }

  const combined = activePools.join('');
  const result: string[] = [];

  // Guarantee at least one character from each enabled charset
  for (const pool of activePools) {
    if (result.length < length) {
      result.push(pool[getRandomInt(pool.length)]);
    }
  }

  while (result.length < length) {
    result.push(combined[getRandomInt(combined.length)]);
  }

  return shuffleChars(result).join('');
}

const COMMON_WEAK_PATTERNS = [
  /^123456/,
  /password/i,
  /qwerty/i,
  /admin/i,
  /steam123/i,
  /^(.)\1+$/,
  /^(012|123|234|345|456|567|678|789|abc|bcd|cde)+$/i,
];

export function analyzePasswordStrength(password: string): StrengthAnalysis {
  if (!password) {
    return {
      level: 'weak',
      label: '弱',
      segments: 1,
      entropyBits: 0,
      score: 0,
      color: 'var(--danger)',
    };
  }

  let poolSize = 0;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 32;

  if (poolSize === 0) poolSize = 26;

  let rawEntropy = password.length * Math.log2(poolSize);

  // Penalize low unique character ratio or obvious weak sequences
  const uniqueRatio = new Set(password).size / password.length;
  if (uniqueRatio < 0.5) {
    rawEntropy *= 0.65;
  }
  const hasCommonPattern = COMMON_WEAK_PATTERNS.some((re) => re.test(password));
  if (hasCommonPattern && password.length < 12) {
    rawEntropy = Math.min(rawEntropy, 38);
  }

  const entropyBits = Math.max(0, Math.round(rawEntropy));

  if (entropyBits < 50 || password.length < 8) {
    return {
      level: 'weak',
      label: '弱',
      segments: 1,
      entropyBits,
      score: Math.min(30, Math.round((entropyBits / 50) * 30)),
      color: 'var(--danger)',
    };
  }
  if (entropyBits < 70) {
    return {
      level: 'medium',
      label: '中',
      segments: 2,
      entropyBits,
      score: 50,
      color: 'var(--warning)',
    };
  }
  if (entropyBits < 100) {
    return {
      level: 'strong',
      label: '强',
      segments: 3,
      entropyBits,
      score: 80,
      color: 'var(--accent-soft)',
    };
  }
  return {
    level: 'very-strong',
    label: '极强',
    segments: 4,
    entropyBits,
    score: 100,
    color: 'var(--success)',
  };
}

export interface SecurityAuditResult {
  weakEntries: VaultEntry[];
  reusedGroups: { password: string; entries: VaultEntry[] }[];
  issueEntryIds: Set<string>;
  strongCount: number;
  issueCount: number;
  healthScore: number;
}

export function runSecurityAudit(entries: VaultEntry[]): SecurityAuditResult {
  const weakEntries: VaultEntry[] = [];
  const passwordMap = new Map<string, VaultEntry[]>();
  const issueEntryIds = new Set<string>();
  let strongCount = 0;

  for (const entry of entries) {
    const analysis = analyzePasswordStrength(entry.password);
    if (analysis.level === 'strong' || analysis.level === 'very-strong') {
      strongCount += 1;
    }
    if (analysis.level === 'weak') {
      weakEntries.push(entry);
      issueEntryIds.add(entry.id);
    }
    if (entry.password.length > 0) {
      const list = passwordMap.get(entry.password) ?? [];
      list.push(entry);
      passwordMap.set(entry.password, list);
    }
  }

  const reusedGroups: { password: string; entries: VaultEntry[] }[] = [];
  for (const [pwd, list] of passwordMap.entries()) {
    if (list.length > 1) {
      reusedGroups.push({ password: pwd, entries: list });
      for (const e of list) {
        issueEntryIds.add(e.id);
      }
    }
  }

  const total = entries.length;
  const issueCount = issueEntryIds.size;
  const healthScore =
    total === 0 ? 100 : Math.max(0, Math.round(((total - issueCount) / total) * 100));

  return {
    weakEntries,
    reusedGroups,
    issueEntryIds,
    strongCount,
    issueCount,
    healthScore,
  };
}

export function formatChineseDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}
