'use client';

import React, { useEffect, useState } from 'react';
import type { RiskLevel } from '@/lib/firestore-schema';
import { getRiskLabel } from '@/lib/scoring-engine';

interface RiskScoreGaugeProps {
  score: number;
  riskLevel: RiskLevel;
  animated?: boolean;
}

export default function RiskScoreGauge({ score, riskLevel, animated = true }: RiskScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(animated ? 0 : score);
  const [mounted, setMounted] = useState(false);

  const radius = 85;
  const circumference = 2 * Math.PI * radius;
  const progress = (animatedScore / 100) * circumference;
  const dashOffset = circumference - progress;

  const colorMap: Record<RiskLevel, string> = {
    green: '#00ff88',
    yellow: '#ffaa00',
    red: '#ff4d4d',
  };

  const bgColorMap: Record<RiskLevel, string> = {
    green: 'rgba(0, 255, 136, 0.1)',
    yellow: 'rgba(255, 170, 0, 0.1)',
    red: 'rgba(255, 77, 77, 0.1)',
  };

  useEffect(() => {
    setMounted(true);
    if (!animated) return;

    const timer = setTimeout(() => {
      const duration = 1500;
      const start = Date.now();

      const animate = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setAnimatedScore(Math.round(score * eased));

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }, 300);

    return () => clearTimeout(timer);
  }, [score, animated]);

  if (!mounted) return null;

  return (
    <div className="score-gauge-container" id="risk-score-gauge">
      <div className="score-gauge">
        <svg viewBox="0 0 200 200">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="score-gauge-bg"
          />

          {/* Glow effect */}
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Progress arc */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="score-gauge-fill"
            style={{
              stroke: colorMap[riskLevel],
              strokeDasharray: circumference,
              strokeDashoffset: dashOffset,
              filter: 'url(#glow)',
            }}
          />
        </svg>

        {/* Center text */}
        <div className="score-gauge-value">
          <div
            className="score-number"
            style={{ color: colorMap[riskLevel] }}
          >
            {animatedScore}
          </div>
          <div className="score-label">/ 100</div>
        </div>
      </div>

      {/* Risk Level Badge */}
      <div
        className="badge"
        style={{
          background: bgColorMap[riskLevel],
          color: colorMap[riskLevel],
          border: `1px solid ${colorMap[riskLevel]}44`,
          marginTop: '16px',
          padding: '8px 20px',
          fontSize: '0.85rem',
        }}
        id="risk-level-badge"
      >
        <div
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: colorMap[riskLevel],
            boxShadow: `0 0 8px ${colorMap[riskLevel]}`,
          }}
        />
        {getRiskLabel(riskLevel)}
      </div>

      {/* Category Breakdown */}
      <div style={{ marginTop: '24px', width: '100%', maxWidth: '320px' }}>
        <div style={{
          fontSize: '0.7rem',
          fontWeight: 600,
          color: 'var(--text-tertiary)',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          marginBottom: '12px',
        }}>
          Breakdown por Categoria
        </div>
      </div>
    </div>
  );
}
