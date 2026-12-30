import React from 'react';
import { AlertTriangle, CheckCircle2, Copy, RefreshCw, ShieldCheck } from 'lucide-react';
import { VaultEntry } from '../types';
import { analyzePasswordStrength, SecurityAuditResult } from '../utils/password';
import { IconTile } from './IconTile';
import { StrengthMeter } from './StrengthMeter';

interface SecurityAuditViewProps {
  audit: SecurityAuditResult;
  totalCount: number;
  onEditEntry: (entry: VaultEntry) => void;
  onQuickUpgradePassword: (entry: VaultEntry) => void;
}

export const SecurityAuditView: React.FC<SecurityAuditViewProps> = ({
  audit,
  totalCount,
  onEditEntry,
  onQuickUpgradePassword,
}) => {
  return (
    <div className="single-page-workspace">
      <div className="page-container">
        <div className="page-eyebrow">
          <span className="eyebrow-sq" />
          <span>本地安全诊断</span>
        </div>
        <h1 className="page-title">
          <span>安全</span>
          <span className="page-title-accent">检查</span>
        </h1>
        <p className="page-subtitle">
          全部检测在本地离线完成，分析弱密码与重复复用风险，不连接任何外部网络。
        </p>

        <div className="kpi-grid">
          <div className="kpi-card">
            <IconTile
              icon="shield-check"
              tone={audit.healthScore >= 85 ? 'green' : audit.healthScore >= 60 ? 'amber' : 'red'}
              size="md"
            />
            <div>
              <div className="kpi-label">密码库安全分</div>
              <div className="kpi-value mono">{audit.healthScore}%</div>
            </div>
          </div>

          <div className="kpi-card">
            <IconTile icon="alert-triangle" tone={audit.weakEntries.length > 0 ? 'red' : 'green'} size="md" />
            <div>
              <div className="kpi-label">弱密码条目</div>
              <div className="kpi-value mono">{audit.weakEntries.length}</div>
            </div>
          </div>

          <div className="kpi-card">
            <IconTile icon="key" tone={audit.reusedGroups.length > 0 ? 'amber' : 'blue'} size="md" />
            <div>
              <div className="kpi-label">重复密码组</div>
              <div className="kpi-value mono">{audit.reusedGroups.length}</div>
            </div>
          </div>
        </div>

        {audit.issueCount === 0 ? (
          <div className="panel-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <CheckCircle2 size={32} color="var(--success)" />
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 3 }}>
                密码库状态极佳（共 {totalCount} 个账号）
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                未检测到弱密码或重复使用的密码，所有条目均达到安全强度标准。
              </div>
            </div>
          </div>
        ) : (
          <>
            {audit.weakEntries.length > 0 && (
              <div className="entries-panel" style={{ marginBottom: 16 }}>
                <div className="entries-panel-header">
                  <div className="entries-panel-title-wrap">
                    <AlertTriangle size={15} color="var(--danger)" />
                    <span>弱密码待处理</span>
                    <span
                      className="count-chip mono"
                      style={{
                        background: 'var(--tile-red-bg)',
                        borderColor: 'var(--danger)',
                        color: 'var(--danger)',
                      }}
                    >
                      {audit.weakEntries.length}
                    </span>
                  </div>
                </div>

                {audit.weakEntries.map((entry) => {
                  const analysis = analyzePasswordStrength(entry.password);
                  return (
                    <div key={entry.id} className="entry-row" style={{ cursor: 'default' }}>
                      <div className="entry-row-left">
                        <IconTile icon={entry.icon} tone={entry.accent} size="md" />
                        <div className="entry-row-info">
                          <div className="entry-row-title">{entry.title}</div>
                          <div className="entry-row-username mono">
                            {entry.username} · 约 {analysis.entropyBits} 位熵
                          </div>
                        </div>
                      </div>
                      <div className="entry-row-right">
                        <StrengthMeter analysis={analysis} />
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ height: 32, padding: '0 12px', fontSize: 12.5 }}
                          onClick={() => onQuickUpgradePassword(entry)}
                        >
                          <RefreshCw size={13} />
                          <span>一键换强密码</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ height: 32, padding: '0 12px', fontSize: 12.5 }}
                          onClick={() => onEditEntry(entry)}
                        >
                          手动修改
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {audit.reusedGroups.length > 0 && (
              <div className="entries-panel">
                <div className="entries-panel-header">
                  <div className="entries-panel-title-wrap">
                    <Copy size={15} color="var(--warning)" />
                    <span>检测到重复使用的密码</span>
                    <span className="count-chip mono">{audit.reusedGroups.length} 组</span>
                  </div>
                </div>

                {audit.reusedGroups.map((group, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '14px 16px',
                      borderBottom:
                        idx < audit.reusedGroups.length - 1
                          ? '1px solid var(--border-subtle)'
                          : 'none',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12.5,
                        color: 'var(--warning)',
                        fontWeight: 600,
                        marginBottom: 10,
                      }}
                    >
                      第 {idx + 1} 组：以下 {group.entries.length} 个账号共用同一密码，建议分别生成独立随机密码
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {group.entries.map((entry) => (
                        <div
                          key={entry.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 12px',
                            background: 'var(--bg-recessed)',
                            border: '1px solid var(--border-default)',
                            gap: 10,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <IconTile icon={entry.icon} tone={entry.accent} size="sm" />
                            <div>
                              <div style={{ fontWeight: 700, fontSize: 13.5 }}>{entry.title}</div>
                              <div className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                {entry.username}
                              </div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              className="btn btn-primary"
                              style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                              onClick={() => onQuickUpgradePassword(entry)}
                            >
                              <ShieldCheck size={13} />
                              <span>替换为新密码</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                              onClick={() => onEditEntry(entry)}
                            >
                              编辑
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
