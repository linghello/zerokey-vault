import React, { useRef, useState } from 'react';
import { Download, FileJson, Lock, ShieldCheck, Upload } from 'lucide-react';
import {
  EncryptedBackupPayload,
  PlainBackupPayload,
  VaultBackupPayload,
  VaultEntry,
} from '../types';
import { decryptJson, encryptJson, isCryptoAvailable } from '../utils/crypto';
import { suggestIconAndAccent } from '../utils/icons';
import { generateId } from '../utils/storage';

interface ImportBackupViewProps {
  entries: VaultEntry[];
  onImportEntries: (imported: VaultEntry[], mode: 'merge' | 'replace') => void;
  onNotify: (msg: string, tone?: 'info' | 'danger') => void;
}

interface TauriGlobal {
  core?: {
    invoke: <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
  };
}

async function saveJsonFile(data: unknown, filename: string): Promise<'saved' | 'cancelled' | 'browser'> {
  const jsonText = JSON.stringify(data, null, 2);
  const tauri = (window as unknown as { __TAURI__?: TauriGlobal }).__TAURI__;
  if (tauri?.core?.invoke) {
    const savedPath = await tauri.core.invoke<string | null>('save_backup_file', {
      filename,
      content: jsonText,
    });
    return savedPath ? 'saved' : 'cancelled';
  }

  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return 'browser';
}

function normalizeImportedEntry(raw: Record<string, unknown>): VaultEntry | null {
  const title = String(raw.title ?? raw.name ?? raw.site ?? '').trim();
  const password = String(raw.password ?? raw.pass ?? raw.pwd ?? '');
  if (!title && !password) return null;

  const category = String(raw.category ?? raw.group ?? raw.tag ?? '导入').trim() || '导入';
  const suggestion = suggestIconAndAccent(title || '未命名', category);
  const now = new Date().toISOString();

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : generateId(),
    title: title || '导入条目',
    username: String(raw.username ?? raw.account ?? raw.user ?? raw.email ?? '').trim(),
    password,
    url: String(raw.url ?? raw.website ?? raw.origin ?? '').trim(),
    category,
    notes: String(raw.notes ?? raw.note ?? raw.memo ?? '来自导入').trim(),
    favorite: Boolean(raw.favorite ?? raw.starred ?? false),
    icon: (raw.icon as VaultEntry['icon']) || suggestion.icon,
    accent: (raw.accent as VaultEntry['accent']) || suggestion.accent,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
  };
}

function parseCsvPasswords(csvText: string): VaultEntry[] {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const splitCsvLine = (line: string): string[] => {
    const out: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  };

  const headers = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const idxName = headers.findIndex((h) => ['name', 'title', '名称'].includes(h));
  const idxUrl = headers.findIndex((h) => ['url', 'website', '网址'].includes(h));
  const idxUser = headers.findIndex((h) => ['username', 'user', 'account', '账号'].includes(h));
  const idxPwd = headers.findIndex((h) => ['password', 'pwd', '密码'].includes(h));
  const idxNote = headers.findIndex((h) => ['note', 'notes', '备注'].includes(h));

  const results: VaultEntry[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const entry = normalizeImportedEntry({
      title: cols[idxName] ?? cols[idxUrl] ?? `导入账号 ${i}`,
      url: idxUrl >= 0 ? cols[idxUrl] : '',
      username: idxUser >= 0 ? cols[idxUser] : '',
      password: idxPwd >= 0 ? cols[idxPwd] : '',
      notes: idxNote >= 0 ? cols[idxNote] : '来自 CSV 导入',
      category: '导入',
    });
    if (entry && entry.password) {
      results.push(entry);
    }
  }
  return results;
}

export const ImportBackupView: React.FC<ImportBackupViewProps> = ({
  entries,
  onImportEntries,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [encryptExport, setEncryptExport] = useState(false);
  const [exportPassphrase, setExportPassphrase] = useState('');
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [pasteJson, setPasteJson] = useState('');
  const [pendingEncrypted, setPendingEncrypted] = useState<EncryptedBackupPayload | null>(null);
  const [decryptPassphrase, setDecryptPassphrase] = useState('');

  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');

  const handleExport = async () => {
    if (entries.length === 0) {
      onNotify('当前密码库为空，暂无可导出条目', 'danger');
      return;
    }

    if (encryptExport) {
      if (!isCryptoAvailable()) {
        onNotify('当前浏览器环境不支持 Web Crypto 加密 API', 'danger');
        return;
      }
      if (exportPassphrase.length < 4) {
        onNotify('请设置至少 4 位备份加密口令', 'danger');
        return;
      }
      try {
        const blob = await encryptJson(entries, exportPassphrase);
        const payload: EncryptedBackupPayload = {
          app: 'zerokey-vault',
          version: 1,
          encrypted: true,
          exportedAt: new Date().toISOString(),
          ...blob,
        };
        const result = await saveJsonFile(payload, `zerokey-vault-encrypted-${dateStamp}.json`);
        if (result !== 'cancelled') {
          onNotify(`已导出 AES-256-GCM 加密备份（${entries.length} 条）`);
          setExportPassphrase('');
        }
      } catch {
        onNotify('加密导出失败，请重试', 'danger');
      }
    } else {
      const payload: PlainBackupPayload = {
        app: 'zerokey-vault',
        version: 1,
        encrypted: false,
        exportedAt: new Date().toISOString(),
        entries,
      };
      try {
        const result = await saveJsonFile(payload, `zerokey-vault-backup-${dateStamp}.json`);
        if (result !== 'cancelled') {
          onNotify(`已导出双端通用 JSON 备份（${entries.length} 条）`);
        }
      } catch {
        onNotify('导出失败，请重试', 'danger');
      }
    }
  };

  const processRawText = (text: string, filename = '') => {
    const trimmed = text.trim();
    if (!trimmed) {
      onNotify('内容为空，请选择有效文件或粘贴 JSON', 'danger');
      return;
    }

    // Handle CSV import (Chrome / Edge)
    if (filename.toLowerCase().endsWith('.csv') || (!trimmed.startsWith('{') && !trimmed.startsWith('[') && trimmed.includes(','))) {
      const csvEntries = parseCsvPasswords(trimmed);
      if (csvEntries.length === 0) {
        onNotify('未能从 CSV 解析出有效密码条目', 'danger');
        return;
      }
      onImportEntries(csvEntries, importMode);
      setPasteJson('');
      return;
    }

    try {
      const parsed = JSON.parse(trimmed) as VaultBackupPayload | Record<string, unknown>[];
      if (
        !Array.isArray(parsed) &&
        parsed &&
        typeof parsed === 'object' &&
        'encrypted' in parsed &&
        parsed.encrypted === true
      ) {
        setPendingEncrypted(parsed as EncryptedBackupPayload);
        setDecryptPassphrase('');
        onNotify('检测到 AES-256 加密备份，请输入备份口令解密');
        return;
      }

      const rawList = Array.isArray(parsed)
        ? parsed
        : Array.isArray((parsed as PlainBackupPayload).entries)
          ? (parsed as PlainBackupPayload).entries
          : [];

      const normalized = rawList
        .map((item) => normalizeImportedEntry(item as unknown as Record<string, unknown>))
        .filter((item): item is VaultEntry => item !== null);

      if (normalized.length === 0) {
        onNotify('JSON 文件中未找到可识别的密码条目', 'danger');
        return;
      }

      onImportEntries(normalized, importMode);
      setPasteJson('');
    } catch {
      onNotify('文件解析失败：请确认是合法的 JSON 或 CSV 文件', 'danger');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      processRawText(String(reader.result ?? ''), file.name);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDecryptImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingEncrypted || !decryptPassphrase) return;
    try {
      const decrypted = await decryptJson<Record<string, unknown>[]>(
        pendingEncrypted,
        decryptPassphrase
      );
      const normalized = decrypted
        .map((item) => normalizeImportedEntry(item))
        .filter((item): item is VaultEntry => item !== null);
      onImportEntries(normalized, importMode);
      setPendingEncrypted(null);
      setDecryptPassphrase('');
    } catch {
      onNotify('解密失败：备份口令错误或文件已损坏', 'danger');
    }
  };

  return (
    <div className="single-page-workspace">
      <div className="page-container">
        <div className="page-eyebrow">
          <span className="eyebrow-sq" />
          <span>Windows 与 Android 双端互通</span>
        </div>
        <h1 className="page-title">
          <span>导入与</span>
          <span className="page-title-accent">备份</span>
        </h1>
        <p className="page-subtitle">
          通过标准 JSON 文件在电脑与手机端自由迁移密码库，支持可选 AES-256-GCM 端到端加密。
        </p>

        <div className="panel-card">
          <h2 className="panel-card-title">
            <Download size={16} color="var(--accent-soft)" />
            <span>导出 JSON 备份文件</span>
          </h2>
          <p className="panel-card-desc">
            当前共 {entries.length} 个账号条目。导出的 JSON 可直接导入 Windows 或安卓端「零钥」。
          </p>

          <div className="toggle-chip-grid" style={{ marginBottom: 14 }}>
            <button
              type="button"
              className={`toggle-chip ${!encryptExport ? 'active' : ''}`}
              onClick={() => setEncryptExport(false)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <FileJson size={15} />
                <span>标准 JSON（双端通用）</span>
              </span>
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>易迁移</span>
            </button>

            <button
              type="button"
              className={`toggle-chip ${encryptExport ? 'active' : ''}`}
              onClick={() => setEncryptExport(true)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <Lock size={15} />
                <span>AES-256 加密 JSON</span>
              </span>
              <span style={{ fontSize: 11.5, color: 'var(--success)' }}>高安全</span>
            </button>
          </div>

          {encryptExport && (
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="field-label" style={{ marginBottom: 0 }}>
                备份加密口令（导入时需输入此口令解密）
              </label>
              <input
                type="password"
                className="form-input mono"
                placeholder="请输入至少 4 位备份口令..."
                value={exportPassphrase}
                onChange={(e) => setExportPassphrase(e.target.value)}
              />
            </div>
          )}

          <button type="button" className="btn btn-primary" onClick={handleExport}>
            <Download size={15} />
            <span>{encryptExport ? '导出加密 JSON 备份' : '导出 JSON 备份文件'}</span>
          </button>
        </div>

        <div className="panel-card">
          <h2 className="panel-card-title">
            <Upload size={16} color="var(--success)" />
            <span>从 JSON 或浏览器 CSV 导入</span>
          </h2>
          <p className="panel-card-desc">
            支持导入「零钥」明文 / AES-256 加密 JSON 文件，以及 Chrome / Edge 导出的 CSV 密码文件。
          </p>

          <div className="toggle-chip-grid" style={{ marginBottom: 14 }}>
            <button
              type="button"
              className={`toggle-chip ${importMode === 'merge' ? 'active' : ''}`}
              onClick={() => setImportMode('merge')}
            >
              <span>合并导入（推荐）</span>
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>保留现有条目</span>
            </button>

            <button
              type="button"
              className={`toggle-chip ${importMode === 'replace' ? 'active' : ''}`}
              onClick={() => setImportMode('replace')}
            >
              <span>覆盖当前密码库</span>
              <span style={{ fontSize: 11.5, color: 'var(--danger)' }}>清空后写入</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv,application/json,text/csv"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} />
              <span>选择本地 JSON / CSV 文件</span>
            </button>
          </div>

          {pendingEncrypted && (
            <form
              onSubmit={handleDecryptImport}
              style={{
                padding: 14,
                background: 'var(--bg-recessed)',
                border: '1px solid var(--accent-border)',
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontWeight: 700,
                  marginBottom: 8,
                }}
              >
                <ShieldCheck size={16} color="var(--accent-soft)" />
                <span>检测到加密备份文件，请输入解密口令</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="password"
                  required
                  className="form-input mono"
                  placeholder="输入导出时设置的口令"
                  value={decryptPassphrase}
                  onChange={(e) => setDecryptPassphrase(e.target.value)}
                  autoFocus
                />
                <button type="submit" className="btn btn-primary">
                  解密并导入
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPendingEncrypted(null)}
                >
                  取消
                </button>
              </div>
            </form>
          )}

          <div className="form-group">
            <label className="field-label" style={{ marginBottom: 0 }}>
              或者直接粘贴 JSON 文本导入（适合手机端快速传输）
            </label>
            <textarea
              className="form-textarea mono"
              placeholder='粘贴导出的 JSON 内容，例如 {"app": "zerokey-vault", "entries": [...]}'
              value={pasteJson}
              onChange={(e) => setPasteJson(e.target.value)}
            />
            <div>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!pasteJson.trim()}
                onClick={() => processRawText(pasteJson, 'pasted.json')}
              >
                解析并导入粘贴内容
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
