import React from 'react';
import type { MoveNumber } from '@/types/workshop';

interface MoveIllustrationProps {
  moveNumber: MoveNumber;
  className?: string;
}

export function MoveIllustration({ moveNumber, className = 'w-full h-44 sm:h-52' }: MoveIllustrationProps) {
  switch (moveNumber) {
    case 1:
      // Press conference podium with microphones and flashing cameras
      return (
        <svg viewBox="0 0 640 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="Press conference podium with microphones and flashing cameras">
          <rect width="640" height="220" rx="12" fill="#F6EFE3" />
          {/* Backdrop horizontal editorial lines */}
          <line x1="40" y1="44" x2="600" y2="44" stroke="#E2D7C5" strokeWidth="1" />
          <line x1="40" y1="88" x2="600" y2="88" stroke="#E2D7C5" strokeWidth="1" />
          <line x1="40" y1="132" x2="600" y2="132" stroke="#E2D7C5" strokeWidth="1" />
          {/* Camera flashes */}
          <g opacity="0.9">
            <circle cx="118" cy="64" r="24" fill="#FFFFFF" opacity="0.85" />
            <path d="M118 34V94M88 64H148M98 44L138 84M138 44L98 84" stroke="#A67A41" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="526" cy="58" r="18" fill="#FFFFFF" opacity="0.85" />
            <path d="M526 36V80M504 58H548M511 43L541 73M541 43L511 73" stroke="#006D77" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="468" cy="96" r="11" fill="#FFFFFF" opacity="0.9" />
            <path d="M468 82V110M454 96H482" stroke="#004FFF" strokeWidth="1.4" strokeLinecap="round" />
          </g>
          {/* Press camera silhouettes left & right */}
          <rect x="64" y="138" width="62" height="40" rx="6" fill="#192B41" />
          <circle cx="95" cy="158" r="13" fill="#FDF8F0" stroke="#004FFF" strokeWidth="2.5" />
          <rect x="78" y="130" width="22" height="8" rx="2" fill="#192B41" />
          <rect x="514" y="142" width="60" height="36" rx="6" fill="#192B41" />
          <circle cx="544" cy="160" r="12" fill="#FDF8F0" stroke="#006D77" strokeWidth="2.5" />
          {/* Center DOE Seal Podium */}
          <path d="M244 128H396L382 220H258L244 128Z" fill="#192B41" />
          <rect x="234" y="118" width="172" height="14" rx="4" fill="#A67A41" />
          <circle cx="320" cy="168" r="21" fill="#FDF8F0" stroke="#A67A41" strokeWidth="2" />
          <path d="M320 155L326 168H314L320 155Z" fill="#006D77" />
          <circle cx="320" cy="173" r="4" fill="#192B41" />
          {/* Cluster of reporters' microphones */}
          <path d="M262 118C268 92 278 82 292 78" stroke="#192B41" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="294" cy="77" rx="8" ry="5" transform="rotate(-18 294 77)" fill="#192B41" />
          <path d="M378 118C372 90 360 80 346 76" stroke="#192B41" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="344" cy="75" rx="8" ry="5" transform="rotate(18 344 75)" fill="#192B41" />
          <path d="M320 118V76" stroke="#192B41" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="313" y="62" width="14" height="18" rx="7" fill="#006D77" />
          <path d="M290 118C292 98 298 92 306 88" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <rect x="302" y="81" width="10" height="12" rx="4" fill="#A67A41" />
          <path d="M350 118C348 98 342 92 334 88" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <rect x="328" y="81" width="10" height="12" rx="4" fill="#004FFF" />
        </svg>
      );

    case 2:
      // Nighttime city skyline with glowing smartphone alert and power grid lines
      return (
        <svg viewBox="0 0 640 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="Nighttime city skyline with glowing smartphone alert and power grid lines">
          <rect width="640" height="220" rx="12" fill="#192B41" />
          {/* Moon & stars */}
          <circle cx="548" cy="48" r="16" fill="#FDF8F0" opacity="0.9" />
          <circle cx="554" cy="44" r="14" fill="#192B41" />
          <circle cx="90" cy="42" r="2" fill="#FDF8F0" opacity="0.6" />
          <circle cx="164" cy="30" r="1.5" fill="#FDF8F0" opacity="0.5" />
          <circle cx="440" cy="36" r="2" fill="#FDF8F0" opacity="0.6" />
          {/* Transmission towers & grid lines */}
          <path d="M72 200L92 92L112 200M78 130H106M74 162H110M92 92L68 112M92 92L116 112" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <path d="M510 200L528 106L546 200M515 138H541M512 168H544" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <path d="M116 112C220 142 410 142 515 122" stroke="#006D77" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d="M106 130C220 158 410 158 512 138" stroke="#A67A41" strokeWidth="1.5" opacity="0.7" />
          {/* City skyline silhouette */}
          <rect x="130" y="134" width="38" height="86" fill="#243B55" />
          <rect x="176" y="106" width="46" height="114" fill="#2A4461" />
          <rect x="230" y="148" width="34" height="72" fill="#243B55" />
          <rect x="378" y="120" width="44" height="100" fill="#2A4461" />
          <rect x="430" y="142" width="48" height="78" fill="#243B55" />
          {/* Flickering windows */}
          <rect x="186" y="118" width="8" height="8" fill="#FDF8F0" opacity="0.7" />
          <rect x="202" y="118" width="8" height="8" fill="#A67A41" opacity="0.8" />
          <rect x="186" y="136" width="8" height="8" fill="#475569" />
          <rect x="202" y="152" width="8" height="8" fill="#FDF8F0" opacity="0.5" />
          <rect x="388" y="134" width="8" height="8" fill="#FDF8F0" opacity="0.7" />
          <rect x="404" y="150" width="8" height="8" fill="#A67A41" opacity="0.8" />
          {/* Glowing 2:00 AM Smartphone */}
          <circle cx="320" cy="112" r="76" fill="#004FFF" opacity="0.16" />
          <rect x="278" y="40" width="84" height="148" rx="14" fill="#0F1B2B" stroke="#E2E8F0" strokeWidth="2" />
          <rect x="286" y="54" width="68" height="116" rx="6" fill="#FDF8F0" />
          <text x="320" y="76" textAnchor="middle" fill="#192B41" fontSize="14" fontWeight="700" fontFamily="sans-serif">02:00</text>
          <rect x="294" y="88" width="52" height="28" rx="4" fill="#A67A41" opacity="0.18" stroke="#A67A41" strokeWidth="1.2" />
          <path d="M320 94L315 103H321L318 111L326 101H320L323 94H320Z" fill="#A67A41" />
          <rect x="294" y="124" width="52" height="8" rx="2" fill="#192B41" opacity="0.2" />
          <rect x="294" y="138" width="38" height="8" rx="2" fill="#192B41" opacity="0.15" />
          <rect x="308" y="176" width="24" height="3" rx="1.5" fill="#475569" />
        </svg>
      );

    case 3:
      // Senate committee hearing chamber with large contested map on an easel
      return (
        <svg viewBox="0 0 640 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="Senate committee hearing chamber with a large contested map on an easel">
          <rect width="640" height="220" rx="12" fill="#F6EFE3" />
          {/* Chamber columns */}
          <rect x="52" y="20" width="24" height="180" fill="#E8DEC9" />
          <rect x="564" y="20" width="24" height="180" fill="#E8DEC9" />
          <line x1="40" y1="196" x2="600" y2="196" stroke="#192B41" strokeWidth="2" />
          {/* Senate dais on left */}
          <path d="M96 146H258V196H96V146Z" fill="#192B41" />
          <rect x="90" y="138" width="174" height="10" rx="3" fill="#A67A41" />
          {/* Gavel */}
          <rect x="132" y="120" width="26" height="10" rx="2" transform="rotate(-15 132 120)" fill="#A67A41" />
          <line x1="148" y1="124" x2="178" y2="136" stroke="#192B41" strokeWidth="3" strokeLinecap="round" />
          {/* Witness table microphone */}
          <path d="M214 138V116" stroke="#192B41" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="214" cy="112" r="5" fill="#006D77" />
          {/* Large contested map on an easel (right-center) */}
          <line x1="364" y1="158" x2="346" y2="196" stroke="#A67A41" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="484" y1="158" x2="502" y2="196" stroke="#A67A41" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="424" y1="30" x2="424" y2="196" stroke="#A67A41" strokeWidth="3" strokeLinecap="round" />
          <rect x="322" y="38" width="204" height="122" rx="6" fill="#FFFFFF" stroke="#192B41" strokeWidth="2.5" />
          {/* Coastline & sea */}
          <path d="M324 114C360 104 396 122 436 106C472 92 496 104 524 96V158H324V114Z" fill="#E0F2FE" />
          {/* Ancestral domain & fisheries overlapping zones */}
          <circle cx="404" cy="96" r="32" fill="#006D77" opacity="0.22" stroke="#006D77" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="446" cy="108" r="28" fill="#A67A41" opacity="0.24" stroke="#A67A41" strokeWidth="2" strokeDasharray="4 3" />
          {/* Green Lane stamp overlap marker */}
          <rect x="412" y="88" width="26" height="26" rx="4" fill="#004FFF" opacity="0.85" />
          <path d="M425 94L420 103H426L423 110L431 100H425L428 94H425Z" fill="#FFFFFF" />
          {/* Legend lines */}
          <rect x="336" y="52" width="54" height="6" rx="2" fill="#192B41" opacity="0.2" />
          <rect x="336" y="64" width="38" height="5" rx="2" fill="#006D77" opacity="0.45" />
        </svg>
      );

    case 4:
      // Executive boardroom table with a single strategic blueprint folder
      return (
        <svg viewBox="0 0 640 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="Executive boardroom table with a single strategic blueprint folder">
          <rect width="640" height="220" rx="12" fill="#F6EFE3" />
          {/* Subtle architectural wall panels */}
          <rect x="64" y="22" width="150" height="72" rx="4" stroke="#E2D7C5" strokeWidth="1.5" />
          <rect x="245" y="22" width="150" height="72" rx="4" stroke="#E2D7C5" strokeWidth="1.5" />
          <rect x="426" y="22" width="150" height="72" rx="4" stroke="#E2D7C5" strokeWidth="1.5" />
          {/* 15-minute clock badge */}
          <circle cx="320" cy="58" r="20" fill="#FFFFFF" stroke="#192B41" strokeWidth="2" />
          <path d="M320 58V44M320 58H332" stroke="#004FFF" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M320 44A14 14 0 0 1 334 58H320V44Z" fill="#004FFF" opacity="0.18" />
          {/* Perspective boardroom table */}
          <path d="M108 118H532L584 206H56L108 118Z" fill="#192B41" />
          <path d="M114 122H526L570 198H70L114 122Z" fill="#233954" />
          {/* Single Strategic Blueprint Folder in center */}
          <path d="M236 136H300L312 146H404L416 190H224L236 136Z" fill="#FDF8F0" stroke="#A67A41" strokeWidth="2" />
          {/* Blueprint grid lines inside folder */}
          <rect x="248" y="152" width="144" height="28" rx="3" fill="#EFF4FF" stroke="#004FFF" strokeWidth="1.5" />
          <line x1="262" y1="162" x2="342" y2="162" stroke="#004FFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="262" y1="171" x2="318" y2="171" stroke="#006D77" strokeWidth="2" strokeLinecap="round" />
          <circle cx="372" cy="166" r="8" stroke="#004FFF" strokeWidth="1.8" />
          <circle cx="372" cy="166" r="3" fill="#72D600" />
          {/* Water glass accent */}
          <rect x="466" y="138" width="18" height="24" rx="3" fill="#E0F2FE" opacity="0.85" />
          <line x1="466" y1="146" x2="484" y2="146" stroke="#006D77" strokeWidth="1.2" />
        </svg>
      );

    case 5:
      // Wooden desk at sunset with a handwritten letter and fountain pen
      return (
        <svg viewBox="0 0 640 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label="Wooden desk at sunset with a handwritten letter and fountain pen">
          <defs>
            <linearGradient id="sunsetBg" x1="320" y1="0" x2="320" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE6C4" />
              <stop offset="100%" stopColor="#F6EFE3" />
            </linearGradient>
          </defs>
          <rect width="640" height="220" rx="12" fill="url(#sunsetBg)" />
          {/* Setting sun through window */}
          <circle cx="320" cy="112" r="46" fill="#A67A41" opacity="0.22" />
          <circle cx="320" cy="112" r="28" fill="#A67A41" opacity="0.45" />
          <line x1="60" y1="114" x2="580" y2="114" stroke="#E2D7C5" strokeWidth="1.5" />
          {/* Wooden desk surface */}
          <rect x="0" y="114" width="640" height="106" fill="#8A6332" />
          <rect x="0" y="114" width="640" height="10" fill="#A67A41" />
          {/* Handwritten memo sheet */}
          <path d="M210 132H430L442 206H198L210 132Z" fill="#FDF8F0" stroke="#192B41" strokeWidth="1.5" />
          {/* Memo header & handwritten lines */}
          <rect x="228" y="144" width="76" height="5" rx="2.5" fill="#192B41" opacity="0.7" />
          <path d="M228 160C256 157 288 163 324 159C356 156 382 161 406 158" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M226 173C262 170 296 175 338 172C368 170 392 174 410 171" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M224 186C258 184 288 188 326 185C348 183 364 186 378 185" stroke="#006D77" strokeWidth="1.8" strokeLinecap="round" />
          {/* Fountain pen resting diagonally */}
          <g transform="rotate(-18 450 176)">
            <rect x="386" y="170" width="96" height="11" rx="5.5" fill="#192B41" />
            <rect x="408" y="170" width="6" height="11" fill="#A67A41" />
            <path d="M386 171L368 175.5L386 180V171Z" fill="#A67A41" />
            <circle cx="376" cy="175.5" r="1.3" fill="#192B41" />
          </g>
        </svg>
      );
  }
}
