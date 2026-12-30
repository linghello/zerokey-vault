import React from 'react';
import { StrengthAnalysis } from '../types';

interface StrengthMeterProps {
  analysis: StrengthAnalysis;
  mode?: 'compact' | 'bars-only';
}

export const StrengthMeter: React.FC<StrengthMeterProps> = ({ analysis, mode = 'compact' }) => {
  const segs = [1, 2, 3, 4];

  const bars = (
    <div className="strength-bars" aria-label={`密码强度：${analysis.label}`}>
      {segs.map((n) => {
        const filled = n <= analysis.segments;
        return (
          <span
            key={n}
            className={`strength-bar-seg ${filled ? `filled-${analysis.level}` : ''}`}
          />
        );
      })}
    </div>
  );

  if (mode === 'bars-only') {
    return bars;
  }

  return (
    <div className="strength-compact">
      <span className="strength-compact-label">{analysis.label}</span>
      {bars}
    </div>
  );
};
