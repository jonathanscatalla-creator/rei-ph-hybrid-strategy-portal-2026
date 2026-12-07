'use client';

import React from 'react';
import type { HorizonKey } from '@/types/workshop';

interface ThreeHorizonsDiagramProps {
  className?: string;
  selectedHorizon?: HorizonKey | null;
  onSelectHorizon?: (horizon: HorizonKey) => void;
}

export function ThreeHorizonsDiagram({
  className = 'w-full h-auto',
  selectedHorizon = null,
  onSelectHorizon,
}: ThreeHorizonsDiagramProps) {
  const interactive = Boolean(onSelectHorizon);

  const getOpacity = (h: HorizonKey) => {
    if (!selectedHorizon) return 1;
    return selectedHorizon === h ? 1 : 0.24;
  };

  const getStrokeWidth = (h: HorizonKey) => {
    if (selectedHorizon === h) return 5;
    return 3.5;
  };

  const handleSelect = (h: HorizonKey) => {
    if (onSelectHorizon) onSelectHorizon(h);
  };

  return (
    <svg
      viewBox="0 0 740 278"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Interactive Three Horizons Framework diagram showing H1 Stability, H2 Transition, and H3 Transformation curves over time"
    >
      <rect width="740" height="278" rx="14" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />

      {/* Axes & subtle horizontal guides */}
      <line x1="68" y1="220" x2="700" y2="220" stroke="#CBD5E1" strokeWidth="1.5" />
      <line x1="68" y1="30" x2="68" y2="220" stroke="#CBD5E1" strokeWidth="1.5" />
      <line x1="68" y1="125" x2="700" y2="125" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4 4" />

      {/* Y-Axis Label */}
      <text
        x="24"
        y="125"
        textAnchor="middle"
        fill="#475569"
        fontSize="11"
        fontWeight="700"
        letterSpacing="0.08em"
        fontFamily="sans-serif"
        transform="rotate(-90 24 125)"
      >
        PREVALENCE
      </text>

      {/* X-Axis Labels: Time — Now -> Near Future -> Far Future */}
      <text x="72" y="242" fill="#192B41" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        Now
      </text>
      <text x="384" y="242" textAnchor="middle" fill="#192B41" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        Near Future
      </text>
      <text x="696" y="242" textAnchor="end" fill="#192B41" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        Far Future
      </text>
      <text
        x="384"
        y="262"
        textAnchor="middle"
        fill="#64748B"
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="0.05em"
        fontFamily="sans-serif"
      >
        TIME — NOW → NEAR FUTURE → FAR FUTURE
      </text>

      {/* H1 Curve — Voice of Stability (Hillside Ochre #A67A41) */}
      <g
        opacity={getOpacity('H1')}
        onClick={() => handleSelect('H1')}
        className={interactive ? 'cursor-pointer transition-opacity duration-200' : ''}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={(e) => {
          if (interactive && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            handleSelect('H1');
          }
        }}
      >
        {/* Wider transparent hit target for effortless clicking */}
        <path
          d="M78 52 C 220 54, 340 142, 688 202"
          stroke="transparent"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M78 52 C 220 54, 340 142, 688 202"
          stroke="#A67A41"
          strokeWidth={getStrokeWidth('H1')}
          strokeLinecap="round"
        />
        <circle cx="116" cy="56" r={selectedHorizon === 'H1' ? 6.5 : 5} fill="#A67A41" />
        <text x="130" y="47" fill="#8A6332" fontSize="12.5" fontWeight="800" fontFamily="sans-serif">
          H1 · Voice of Stability
        </text>
        <text x="130" y="62" fill="#64748B" fontSize="10.5" fontWeight="600" fontFamily="sans-serif">
          Business As Usual
        </text>
        <text x="686" y="214" textAnchor="end" fill="#8A6332" fontSize="10" fontWeight="700" fontFamily="sans-serif">
          Elements to Keep
        </text>
      </g>

      {/* H2 Curve — Voice of Transition (Global Blue #004FFF) */}
      <g
        opacity={getOpacity('H2')}
        onClick={() => handleSelect('H2')}
        className={interactive ? 'cursor-pointer transition-opacity duration-200' : ''}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={(e) => {
          if (interactive && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            handleSelect('H2');
          }
        }}
      >
        <path
          d="M78 202 C 206 196, 266 72, 384 72 C 502 72, 560 186, 688 198"
          stroke="transparent"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M78 202 C 206 196, 266 72, 384 72 C 502 72, 560 186, 688 198"
          stroke="#004FFF"
          strokeWidth={getStrokeWidth('H2')}
          strokeLinecap="round"
          strokeDasharray="8 5"
        />
        <circle cx="384" cy="72" r={selectedHorizon === 'H2' ? 6.5 : 5} fill="#004FFF" />
        <text x="384" y="45" textAnchor="middle" fill="#0040CC" fontSize="12.5" fontWeight="800" fontFamily="sans-serif">
          H2 · Voice of Transition
        </text>
        <text x="384" y="60" textAnchor="middle" fill="#64748B" fontSize="10.5" fontWeight="600" fontFamily="sans-serif">
          Emerging Innovations &amp; Bridges
        </text>
      </g>

      {/* H3 Curve — Voice of Transformation (Ecological Teal #006D77) */}
      <g
        opacity={getOpacity('H3')}
        onClick={() => handleSelect('H3')}
        className={interactive ? 'cursor-pointer transition-opacity duration-200' : ''}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={(e) => {
          if (interactive && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            handleSelect('H3');
          }
        }}
      >
        <path
          d="M78 210 C 290 208, 424 128, 688 50"
          stroke="transparent"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M78 210 C 290 208, 424 128, 688 50"
          stroke="#006D77"
          strokeWidth={getStrokeWidth('H3')}
          strokeLinecap="round"
        />
        <circle cx="644" cy="63" r={selectedHorizon === 'H3' ? 6.5 : 5} fill="#006D77" />
        <text x="632" y="48" textAnchor="end" fill="#00575F" fontSize="12.5" fontWeight="800" fontFamily="sans-serif">
          H3 · Voice of Transformation
        </text>
        <text x="632" y="63" textAnchor="end" fill="#64748B" fontSize="10.5" fontWeight="600" fontFamily="sans-serif">
          New Paradigms
        </text>
        <text x="82" y="198" fill="#00575F" fontSize="10" fontWeight="700" fontFamily="sans-serif">
          Seeds of Change
        </text>
      </g>
    </svg>
  );
}
