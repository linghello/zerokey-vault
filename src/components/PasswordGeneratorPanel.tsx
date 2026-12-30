import React, { useEffect, useState } from 'react';
import { Check, Copy, Minus, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { GeneratorOptions } from '../types';
import { analyzePasswordStrength, generatePassword } from '../utils/password';
import { StrengthMeter } from './StrengthMeter';

interface PasswordGeneratorPanelProps {
  initialOptions: GeneratorOptions;
  onApply?: (password: string) => void;
  onSaveAsNew?: (password: string) => void;
  onCopy?: (password: string) => void;
  compact?: boolean;
}

function renderHighlightedPassword(pwd: string) {
  return pwd.split('').map((ch, idx) => {
    let cls = 'char-symbol';
    if (/[A-Z]/.test(ch)) cls = 'char-upper';
    else if (/[a-z]/.test(ch)) cls = 'char-lower';
    else if (/[0-9]/.test(ch)) cls = 'char-digit';
    return (
      <span key={idx} className={cls}>
        {ch}
      </span>
    );
  });
}

export const PasswordGeneratorPanel: React.FC<PasswordGeneratorPanelProps> = ({
  initialOptions,
  onApply,
  onSaveAsNew,
  onCopy,
  compact = false,
}) => {
  const [options, setOptions] = useState<GeneratorOptions>(initialOptions);
  const [generated, setGenerated] = useState<string>(() => generatePassword(initialOptions));
  const [copied, setCopied] = useState(false);

  const regenerate = (nextOpts: GeneratorOptions) => {
    setOptions(nextOpts);
    setGenerated(generatePassword(nextOpts));
  };

  useEffect(() => {
    setOptions(initialOptions);
    setGenerated(generatePassword(initialOptions));
  }, [initialOptions]);

  const toggleFlag = (key: keyof Omit<GeneratorOptions, 'length'>) => {
    const next = { ...options, [key]: !options[key] };
    // Ensure at least one character type stays enabled
    if (!next.uppercase && !next.lowercase && !next.numbers && !next.symbols) {
      return;
    }
    regenerate(next);
  };

  const setLength = (len: number) => {
    const clamped = Math.min(64, Math.max(8, len));
    regenerate({ ...options, length: clamped });
  };

  const analysis = analyzePasswordStrength(generated);

  const handleCopy = () => {
    if (onCopy) {
      onCopy(generated);
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(generated);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="generator-box">
      <div className="generator-output mono">
        <div style={{ flex: 1, minWidth: 0, lineHeight: 1.45 }}>
          {renderHighlightedPassword(generated)}
        </div>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <button
            type="button"
            className="icon-square-btn"
            title="重新生成"
            onClick={() => setGenerated(generatePassword(options))}
          >
            <RefreshCw size={15} />
          </button>
          <button
            type="button"
            className="icon-square-btn accent-tint"
            title="复制生成的密码"
            onClick={handleCopy}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>实时强度</span>
          <strong style={{ fontSize: 14 }}>{analysis.label}</strong>
          <StrengthMeter analysis={analysis} mode="bars-only" />
        </div>
        <span className="entropy-text mono">
          {options.length} 位 · 约 {analysis.entropyBits} 位熵
        </span>
      </div>

      <div style={{ marginBottom: 14 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>
            密码长度（支持 8 - 64 位）
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="icon-square-btn"
              style={{ width: 26, height: 26 }}
              onClick={() => setLength(options.length - 1)}
              aria-label="减少长度"
            >
              <Minus size={12} />
            </button>
            <span
              className="mono"
              style={{
                minWidth: 38,
                textAlign: 'center',
                fontWeight: 700,
                fontSize: 14,
                color: 'var(--accent-soft)',
              }}
            >
              {options.length}
            </span>
            <button
              type="button"
              className="icon-square-btn"
              style={{ width: 26, height: 26 }}
              onClick={() => setLength(options.length + 1)}
              aria-label="增加长度"
            >
              <Plus size={12} />
            </button>
          </div>
        </div>

        <input
          type="range"
          min={8}
          max={64}
          value={options.length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="range-slider"
        />

        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            color: 'var(--text-muted)',
            marginTop: 4,
          }}
        >
          {[8, 12, 16, 20, 32, 48, 64].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setLength(preset)}
              style={{
                color: options.length === preset ? 'var(--accent-soft)' : 'var(--text-muted)',
                fontWeight: options.length === preset ? 700 : 400,
                padding: '2px 4px',
              }}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="toggle-chip-grid" style={{ marginBottom: compact ? 12 : 16 }}>
        <button
          type="button"
          className={`toggle-chip ${options.uppercase ? 'active' : ''}`}
          onClick={() => toggleFlag('uppercase')}
        >
          <span>大写字母</span>
          <span className="mono" style={{ fontSize: 12 }}>
            A-Z
          </span>
        </button>

        <button
          type="button"
          className={`toggle-chip ${options.lowercase ? 'active' : ''}`}
          onClick={() => toggleFlag('lowercase')}
        >
          <span>小写字母</span>
          <span className="mono" style={{ fontSize: 12 }}>
            a-z
          </span>
        </button>

        <button
          type="button"
          className={`toggle-chip ${options.numbers ? 'active' : ''}`}
          onClick={() => toggleFlag('numbers')}
        >
          <span>数字</span>
          <span className="mono" style={{ fontSize: 12 }}>
            0-9
          </span>
        </button>

        <button
          type="button"
          className={`toggle-chip ${options.symbols ? 'active' : ''}`}
          onClick={() => toggleFlag('symbols')}
        >
          <span>特殊符号</span>
          <span className="mono" style={{ fontSize: 12 }}>
            !@#$
          </span>
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12.5,
            color: 'var(--text-secondary)',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={options.excludeAmbiguous}
            onChange={() => toggleFlag('excludeAmbiguous')}
          />
          <span>排除易混淆字符 (0, O, 1, l, I)</span>
        </label>

        <div style={{ display: 'flex', gap: 8 }}>
          {onApply && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onApply(generated)}
            >
              <Sparkles size={14} />
              <span>填入此密码</span>
            </button>
          )}
          {onSaveAsNew && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onSaveAsNew(generated)}
            >
              <Plus size={15} />
              <span>存入密码库</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
