import React from 'react';

/**
 * Koleksi definisi gradient & shadow 3D untuk mensimulasikan komponen hardware nyata.
 */
export function IotSvgDefs() {
  return (
    <defs>
      <pattern id="wokwi-grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <circle cx="10" cy="10" r="0.7" fill="rgba(255,255,255,0.085)" />
      </pattern>

      {/* Drop Shadows 3D */}
      <filter id="board-shadow-3d" x="-12%" y="-12%" width="130%" height="135%">
        <feDropShadow dx="2" dy="6" stdDeviation="4.5" floodColor="#000000" floodOpacity="0.65" />
      </filter>
      <filter id="part-shadow-3d" x="-25%" y="-25%" width="160%" height="165%">
        <feDropShadow dx="1.8" dy="3.8" stdDeviation="2.4" floodColor="#000000" floodOpacity="0.58" />
      </filter>
      <filter id="knob-shadow-3d" x="-30%" y="-30%" width="170%" height="175%">
        <feDropShadow dx="1.2" dy="4.2" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.62" />
      </filter>

      {/* PCB & Case Gradients */}
      <linearGradient id="pcb-uno-3d" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0%" stopColor="#009aa2" />
        <stop offset="55%" stopColor="#00878F" />
        <stop offset="100%" stopColor="#006b72" />
      </linearGradient>
      <linearGradient id="pcb-blue-3d" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1e56b3" />
        <stop offset="55%" stopColor="#12408c" />
        <stop offset="100%" stopColor="#0b285c" />
      </linearGradient>
      <linearGradient id="pcb-black-3d" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#262830" />
        <stop offset="100%" stopColor="#101115" />
      </linearGradient>

      {/* Brushed Metal Cylindrical & Flat Gradients */}
      <linearGradient id="metal-silver" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f1f5f9" />
        <stop offset="35%" stopColor="#cbd5e1" />
        <stop offset="70%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
      <linearGradient id="metal-usb-top" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="25%" stopColor="#e2e8f0" />
        <stop offset="75%" stopColor="#9ca3af" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <radialGradient id="pot-dial-3d" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="55%" stopColor="#cbd5e1" />
        <stop offset="88%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#64748b" />
      </radialGradient>

      {/* Axial Resistor 3D Cylinder Shading */}
      <linearGradient id="resistor-3d-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="22%" stopColor="#fde68a" />
        <stop offset="65%" stopColor="#d99b43" />
        <stop offset="100%" stopColor="#925814" />
      </linearGradient>

      {/* 3D LED Off & Lit Gradients */}
      <radialGradient id="led-3d-red-on" cx="36%" cy="30%" r="68%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="28%" stopColor="#fca5a5" />
        <stop offset="65%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#991b1b" />
      </radialGradient>
      <radialGradient id="led-3d-red-off" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#dc2626" stopOpacity="0.88" />
        <stop offset="65%" stopColor="#991b1b" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#450a0a" />
      </radialGradient>

      <radialGradient id="led-3d-amber-on" cx="36%" cy="30%" r="68%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="28%" stopColor="#fde047" />
        <stop offset="65%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </radialGradient>
      <radialGradient id="led-3d-amber-off" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#d97706" stopOpacity="0.85" />
        <stop offset="65%" stopColor="#92400e" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#451a03" />
      </radialGradient>

      <radialGradient id="led-3d-green-on" cx="36%" cy="30%" r="68%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="28%" stopColor="#86efac" />
        <stop offset="65%" stopColor="#22c55e" />
        <stop offset="100%" stopColor="#14532d" />
      </radialGradient>
      <radialGradient id="led-3d-green-off" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#16a34a" stopOpacity="0.85" />
        <stop offset="65%" stopColor="#14532d" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#052e16" />
      </radialGradient>

      {/* Glass Sheen & Volumetric Light Bloom Filters */}
      <linearGradient id="glass-sheen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="45%" stopColor="#ffffff" stopOpacity="0.02" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
      <filter id="red-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="amber-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="green-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="blue-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="seg-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="1.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

const SEG_MAP = {
  '0': ['a', 'b', 'c', 'd', 'e', 'f'],
  '1': ['b', 'c'],
  '2': ['a', 'b', 'g', 'e', 'd'],
  '3': ['a', 'b', 'g', 'c', 'd'],
  '4': ['f', 'g', 'b', 'c'],
  '5': ['a', 'f', 'g', 'c', 'd'],
  '6': ['a', 'f', 'g', 'c', 'd', 'e'],
  '7': ['a', 'b', 'c'],
  '8': ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  '9': ['a', 'b', 'c', 'd', 'f', 'g'],
};

function renderSevenSegDigit(char, x, y, litColor, dimColor) {
  const on = new Set(SEG_MAP[char] || []);
  const segs = {
    a: `M ${x + 2} ${y} H ${x + 11} L ${x + 9.5} ${y + 2.2} H ${x + 3.5} Z`,
    b: `M ${x + 11.5} ${y + 0.8} L ${x + 13} ${y + 2} V ${y + 10.5} L ${x + 11.2} ${y + 11.6} L ${x + 9.6} ${y + 9.8} V ${y + 2.8} Z`,
    c: `M ${x + 11.2} ${y + 12.6} L ${x + 13} ${y + 13.8} V ${y + 22.2} L ${x + 11.4} ${y + 23.4} L ${x + 9.6} ${y + 21.4} V ${y + 14.4} Z`,
    d: `M ${x + 3.5} ${y + 21.8} H ${x + 9.5} L ${x + 11} ${y + 24} H ${x + 2} Z`,
    e: `M ${x + 0.2} ${y + 13.8} L ${x + 1.8} ${y + 12.6} L ${x + 3.4} ${y + 14.4} V ${y + 21.4} L ${x + 1.6} ${y + 23.4} L ${x + 0.2} ${y + 22.2} Z`,
    f: `M ${x + 0.2} ${y + 2} L ${x + 1.6} ${y + 0.8} L ${x + 3.4} ${y + 2.8} V ${y + 9.8} L ${x + 1.8} ${y + 11.6} L ${x + 0.2} ${y + 10.5} Z`,
    g: `M ${x + 2.5} ${y + 12.1} L ${x + 4} ${y + 10.8} H ${x + 9} L ${x + 10.5} ${y + 12.1} L ${x + 9} ${y + 13.4} H ${x + 4} Z`,
  };
  return (
    <g>
      {Object.entries(segs).map(([k, d]) => {
        const active = on.has(k);
        return (
          <path
            key={k}
            d={d}
            fill={active ? litColor : dimColor}
            filter={active ? 'url(#seg-glow)' : undefined}
          />
        );
      })}
    </g>
  );
}

/**
 * Papan Arduino Uno R3 Tiga Dimensi (240x172)
 */
export function renderUnoBoard3D(simState) {
  const topLeftLabels = ['SCL', 'SDA', 'AREF', 'GND', '13', '12', '~11', '~10', '~9', '8'];
  const topRightLabels = ['7', '~6', '~5', '4', '~3', '2', 'TX→1', 'RX←0'];
  const pwrLabels = ['', 'IOREF', 'RESET', '3.3V', '5V', 'GND', 'GND', 'Vin'];
  const analogLabels = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];

  const isRunning = !!simState.running;
  const ledLOn = isRunning && (simState.leds?.['led-red'] > 0 || simState.leds?.D13 > 0 || simState.buzzerOn);
  const txOn = isRunning && (simState.buzzerOn || simState.buttonPressed || (simState.mqttHistory?.length ?? 0) > 0);

  return (
    <g filter="url(#board-shadow-3d)">
      {/* 3D PCB Bottom Bevel Edge (FR4 Substrate Thickness) */}
      <path
        d="M 5 3 H 231 L 240 12 V 144 L 234 150 V 167 L 226 175 H 5 Q 0 175 0 169 V 9 Q 0 3 5 3 Z"
        fill="#004d52"
      />

      {/* Main Gradient PCB Deck */}
      <path
        d="M 5 0 H 231 L 240 9 V 141 L 234 147 V 164 L 226 172 H 5 Q 0 172 0 166 V 6 Q 0 0 5 0 Z"
        fill="url(#pcb-uno-3d)"
        stroke="#00b4be"
        strokeWidth="0.9"
      />

      {/* Printed Copper Routing Lines */}
      <path d="M 100 15 V 44 H 130 V 92" fill="none" stroke="#006d75" strokeWidth="1.2" />
      <path d="M 168 158 V 130 H 152 V 114" fill="none" stroke="#006d75" strokeWidth="1.2" />
      <path d="M 68 15 V 34 H 88" fill="none" stroke="#006d75" strokeWidth="1" />

      {/* 4 Gold-Rimmed Recessed Mounting Holes */}
      {[
        [15, 13],
        [223, 14],
        [15, 158],
        [222, 160],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="4.5" fill="#facc15" stroke="#a16207" strokeWidth="0.5" />
          <circle cx={cx} cy={cy} r="2.7" fill="#0f1115" />
          <path d={`M ${cx - 2} ${cy - 1} A 2.6 2.6 0 0 1 ${cx + 2} ${cy - 1}`} fill="none" stroke="#334155" strokeWidth="0.7" />
        </g>
      ))}

      {/* 3D Tactile Reset Button */}
      <g>
        <rect x="23" y="7" width="18" height="15" rx="1.5" fill="#475569" />
        <rect x="24" y="6" width="16" height="14" rx="1.5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.7" />
        <circle cx="32.5" cy="13.5" r="3.4" fill="#7f1d1d" />
        <circle cx="32" cy="12.8" r="3.1" fill="#ef4444" stroke="#fca5a5" strokeWidth="0.5" />
        <text x="50" y="25" fontSize="4" fontWeight="bold" fill="#e0f2fe" transform="rotate(-90 50 25)">
          RESET
        </text>
      </g>

      {/* 3D Brushed Steel USB Type-B Connector */}
      <g>
        <rect x="-15" y="34" width="44" height="35" rx="1.5" fill="#475569" />
        <rect x="-15" y="31" width="44" height="35" rx="1.5" fill="url(#metal-usb-top)" stroke="#64748b" strokeWidth="0.9" />
        <rect x="-15" y="32" width="5" height="33" fill="#94a3b8" />
        <line x1="11" y1="31" x2="11" y2="66" stroke="#64748b" strokeWidth="0.9" opacity="0.55" />
        <rect x="15" y="37" width="11" height="23" rx="1" fill="#e2e8f0" opacity="0.55" />
        <line x1="-10" y1="33" x2="26" y2="33" stroke="#ffffff" strokeWidth="1" opacity="0.55" />
      </g>

      {/* ATmega16U2 USB IC + 16MHz Crystal Resonators */}
      <g>
        <rect x="42" y="38" width="14" height="14" rx="1" fill="#09090b" />
        <rect x="42" y="36.5" width="14" height="13.5" rx="1" fill="#18181b" stroke="#3f3f46" strokeWidth="0.6" />
        <rect x="33" y="55" width="18" height="7" rx="3.2" fill="url(#metal-usb-top)" stroke="#64748b" strokeWidth="0.7" />
        <rect x="64" y="69" width="16" height="6.5" rx="3" fill="url(#metal-usb-top)" stroke="#64748b" strokeWidth="0.7" />
      </g>

      {/* 3D Black DC Barrel Power Jack & Electrolytic Capacitors */}
      <g>
        <rect x="-11" y="117" width="40" height="30" rx="1.5" fill="#030712" />
        <rect x="-11" y="114" width="40" height="29" rx="1.5" fill="#18181b" stroke="#27272a" strokeWidth="1" />
        <rect x="-11" y="120" width="6" height="17" fill="#27272a" />
        <line x1="-9" y1="115.5" x2="27" y2="115.5" stroke="#3f3f46" strokeWidth="1" />
        {/* Voltage Regulator */}
        <rect x="34" y="92" width="15" height="14" rx="1" fill="#111216" stroke="#3f3f46" strokeWidth="0.6" />
        <rect x="38" y="88" width="7" height="4" fill="#94a3b8" />
        {/* 2 Cylindrical Aluminum Capacitors */}
        {[42, 58].map((cx) => (
          <g key={cx}>
            <circle cx={cx + 0.8} cy="134.5" r="6.8" fill="#0f172a" opacity="0.65" />
            <circle cx={cx} cy="133" r="6.5" fill="url(#pot-dial-3d)" stroke="#475569" strokeWidth="0.8" />
            <path d={`M ${cx - 6.5} 133 A 6.5 6.5 0 0 1 ${cx} 126.5 V 139.5 A 6.5 6.5 0 0 1 ${cx - 6.5} 133 Z`} fill="#1e293b" opacity="0.48" />
          </g>
        ))}
      </g>

      {/* 3D TOP FEMALE PIN HEADER */}
      <rect x="63" y="3" width="82" height="13" rx="1" fill="#09090b" />
      <rect x="63" y="1.5" width="82" height="12.5" rx="1" fill="#18191e" stroke="#333640" strokeWidth="0.6" />
      <rect x="151" y="3" width="66" height="13" rx="1" fill="#09090b" />
      <rect x="151" y="1.5" width="66" height="12.5" rx="1" fill="#18191e" stroke="#333640" strokeWidth="0.6" />

      {topLeftLabels.map((lbl, i) => {
        const px = 68 + i * 8;
        return (
          <g key={lbl}>
            <rect x={px - 2.4} y="5.5" width="4.8" height="5.5" fill="#2d3139" stroke="#64748b" strokeWidth="0.4" />
            <rect x={px - 1.1} y="7" width="2.2" height="2.6" fill="#050507" />
            <text
              x={px + 1.5}
              y="24"
              fontSize="4.9"
              fontWeight="600"
              fill="#f8fafc"
              textAnchor="end"
              fontFamily="monospace"
              transform={`rotate(-90 ${px + 1.5} 24)`}
            >
              {lbl}
            </text>
          </g>
        );
      })}
      {topRightLabels.map((lbl, i) => {
        const px = 156 + i * 8;
        return (
          <g key={lbl}>
            <rect x={px - 2.4} y="5.5" width="4.8" height="5.5" fill="#2d3139" stroke="#64748b" strokeWidth="0.4" />
            <rect x={px - 1.1} y="7" width="2.2" height="2.6" fill="#050507" />
            <text
              x={px + 1.5}
              y="24"
              fontSize="4.9"
              fontWeight="600"
              fill="#f8fafc"
              textAnchor="end"
              fontFamily="monospace"
              transform={`rotate(-90 ${px + 1.5} 24)`}
            >
              {lbl}
            </text>
          </g>
        );
      })}
      <text x="148" y="42" fontSize="5.5" fontWeight="bold" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">
        DIGITAL (PWM ~)
      </text>
      <line x1="100" y1="36" x2="213" y2="36" stroke="#ffffff" strokeWidth="0.6" opacity="0.85" />

      {/* 3D BOTTOM FEMALE PIN HEADER */}
      <rect x="87" y="158" width="66" height="13" rx="1" fill="#09090b" />
      <rect x="87" y="156.5" width="66" height="12.5" rx="1" fill="#18191e" stroke="#333640" strokeWidth="0.6" />
      <rect x="163" y="158" width="50" height="13" rx="1" fill="#09090b" />
      <rect x="163" y="156.5" width="50" height="12.5" rx="1" fill="#18191e" stroke="#333640" strokeWidth="0.6" />

      {pwrLabels.map((lbl, i) => {
        const px = 92 + i * 8;
        return (
          <g key={`pwr-${i}`}>
            <rect x={px - 2.4} y="160" width="4.8" height="5.5" fill="#2d3139" stroke="#64748b" strokeWidth="0.4" />
            <rect x={px - 1.1} y="161.5" width="2.2" height="2.6" fill="#050507" />
            {lbl && (
              <text
                x={px + 1.5}
                y="153"
                fontSize="4.7"
                fontWeight="600"
                fill="#f8fafc"
                textAnchor="start"
                fontFamily="monospace"
                transform={`rotate(-90 ${px + 1.5} 153)`}
              >
                {lbl}
              </text>
            )}
          </g>
        );
      })}
      {analogLabels.map((lbl, i) => {
        const px = 168 + i * 8;
        return (
          <g key={lbl}>
            <rect x={px - 2.4} y="160" width="4.8" height="5.5" fill="#2d3139" stroke="#64748b" strokeWidth="0.4" />
            <rect x={px - 1.1} y="161.5" width="2.2" height="2.6" fill="#050507" />
            <text
              x={px + 1.5}
              y="153"
              fontSize="4.9"
              fontWeight="600"
              fill="#f8fafc"
              textAnchor="start"
              fontFamily="monospace"
              transform={`rotate(-90 ${px + 1.5} 153)`}
            >
              {lbl}
            </text>
          </g>
        );
      })}
      <line x1="99" y1="131" x2="149" y2="131" stroke="#ffffff" strokeWidth="0.6" opacity="0.85" />
      <text x="124" y="128" fontSize="5.2" fontWeight="bold" fill="#ffffff" textAnchor="middle">POWER</text>
      <line x1="166" y1="131" x2="210" y2="131" stroke="#ffffff" strokeWidth="0.6" opacity="0.85" />
      <text x="188" y="128" fontSize="5.2" fontWeight="bold" fill="#ffffff" textAnchor="middle">ANALOG IN</text>

      {/* Glowing SMD LEDs */}
      <g>
        <rect x="74" y="45" width="5" height="3" rx="0.5" fill="#e2e8f0" />
        <rect x="75" y="45.4" width="3" height="2.2" fill={ledLOn ? '#fbbf24' : '#78350f'} filter={ledLOn ? 'url(#amber-glow)' : undefined} />
        {ledLOn && <circle cx="76.5" cy="46.5" r="7" fill="#fbbf24" opacity="0.35" />}
        <text x="70" y="48.5" fontSize="4.6" fontWeight="bold" fill="#ffffff" textAnchor="end">L</text>

        <rect x="74" y="61" width="5" height="3" rx="0.5" fill="#e2e8f0" />
        <rect x="75" y="61.4" width="3" height="2.2" fill={txOn ? '#f59e0b' : '#451a03'} filter={txOn ? 'url(#amber-glow)' : undefined} />
        <text x="70" y="64.5" fontSize="4.6" fontWeight="bold" fill="#ffffff" textAnchor="end">TX</text>

        <rect x="74" y="69" width="5" height="3" rx="0.5" fill="#e2e8f0" />
        <rect x="75" y="69.4" width="3" height="2.2" fill="#451a03" />
        <text x="70" y="72.5" fontSize="4.6" fontWeight="bold" fill="#ffffff" textAnchor="end">RX</text>

        <rect x="198" y="64" width="5.5" height="3.2" rx="0.5" fill="#e2e8f0" />
        <rect x="199.2" y="64.4" width="3" height="2.4" fill={isRunning ? '#22c55e' : '#14532d'} filter={isRunning ? 'url(#green-glow)' : undefined} />
        {isRunning && <circle cx="200.7" cy="65.6" r="8" fill="#4ade80" opacity="0.3" />}
        <text x="207" y="67.5" fontSize="5" fontWeight="bold" fill="#ffffff">ON</text>
      </g>

      {/* Crisp Arduino Silkscreen */}
      <g transform="translate(88, 53)">
        <rect x="-2" y="-3" width="34" height="19" rx="9" fill="#ffffff" opacity="0.98" />
        <circle cx="8" cy="6.5" r="5.5" fill="none" stroke="#00878F" strokeWidth="2.4" />
        <circle cx="20" cy="6.5" r="5.5" fill="none" stroke="#00878F" strokeWidth="2.4" />
        <text x="8" y="8.6" textAnchor="middle" fontSize="6.8" fontWeight="bold" fill="#00878F">-</text>
        <text x="20" y="9" textAnchor="middle" fontSize="6.8" fontWeight="bold" fill="#00878F">+</text>
        <text x="38" y="11" fontSize="13.5" fontWeight="900" fill="#ffffff" fontFamily="sans-serif" letterSpacing="0.5">UNO</text>
        <text x="0" y="29" fontSize="9.5" fontWeight="900" fill="#ffffff" fontFamily="sans-serif" letterSpacing="1.2">ARDUINO</text>
      </g>

      {/* 3D 28-pin ATmega328P DIP IC inside Recessed Socket */}
      <g transform="translate(96, 98)">
        <rect x="-2" y="-3" width="118" height="26" rx="1.5" fill="#09090b" stroke="#3f3f46" strokeWidth="0.9" />
        {Array.from({ length: 14 }).map((_, idx) => (
          <g key={idx}>
            <rect x={4 + idx * 8} y="-6" width="3.5" height="4" fill="url(#metal-silver)" />
            <rect x={4 + idx * 8} y="21.5" width="3.5" height="4" fill="url(#metal-silver)" />
          </g>
        ))}
        <rect x="1" y="1" width="112" height="19" rx="1" fill="#050507" />
        <rect x="1" y="0" width="112" height="18.5" rx="1" fill="#18181b" stroke="#3f3f46" strokeWidth="0.7" />
        <line x1="2" y1="1.2" x2="112" y2="1.2" stroke="#3f3f46" strokeWidth="0.7" />
        <path d="M 1 5.5 A 4.2 4.2 0 0 1 1 13.5" fill="#27272a" stroke="#52525b" />
        <circle cx="8" cy="14" r="1.8" fill="#27272a" />
        <text x="57" y="11.5" textAnchor="middle" fontSize="6.2" fill="#a1a1aa" fontFamily="monospace">
          ATMEGA328P-PU
        </text>
      </g>

      {/* 3D 6-Pin ICSP Header */}
      <g transform="translate(218, 86)">
        <rect x="0" y="0" width="16" height="24" rx="1" fill="#111216" stroke="#3f3f46" strokeWidth="0.8" />
        {[0, 1].map((col) =>
          [0, 1, 2].map((row) => (
            <g key={`${col}-${row}`}>
              <circle cx={4.5 + col * 7} cy={4.5 + row * 7.5} r="2" fill="#94a3b8" />
              <circle cx={4.1 + col * 7} cy={4 + row * 7.5} r="1.4" fill="#f8fafc" />
            </g>
          ))
        )}
      </g>
    </g>
  );
}

/**
 * Render Komponen 3D Lengkap (untuk Canvas Simulator & Ikon Menu Add Part)
 */
export function renderComponent3D(comp, simState = {}, handlers = {}) {
  const { onToggleButton, onRotateEncoder, onChangePotentiometer } = handlers;
  const isRunning = simState.running !== false;

  switch (comp.type) {
    case 'board': {
      if (comp.name?.toLowerCase().includes('esp32')) {
        return (
          <g filter="url(#board-shadow-3d)">
            <rect x="0" y="3" width="170" height="190" rx="4" fill="#09090b" />
            <rect x="0" y="0" width="170" height="190" rx="4" fill="url(#pcb-black-3d)" stroke="#3f3f46" strokeWidth="1.5" />
            <rect x="35" y="-12" width="100" height="30" rx="2" fill="#1f2026" stroke="#52525b" strokeWidth="1" />
            <path d="M48 4 h18 v8 h-12 v6 h22" stroke="#eab308" strokeWidth="2" fill="none" />
            <rect x="35" y="24" width="100" height="68" rx="2" fill="url(#metal-usb-top)" stroke="#94a3b8" strokeWidth="1.2" />
            <text x="85" y="54" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#18181b">ESP-WROOM-32</text>
            <text x="85" y="68" textAnchor="middle" fontSize="7.5" fill="#475569">Wi-Fi + BLE 240MHz</text>
            <circle
              cx="148"
              cy="32"
              r="4"
              fill={isRunning && simState.wifiConnected ? '#38bdf8' : '#334155'}
              filter={isRunning && simState.wifiConnected ? 'url(#blue-glow)' : undefined}
            />
            {isRunning && simState.wifiConnected && (
              <circle cx="148" cy="32" r="9" fill="#38bdf8" opacity="0.28" className="animate-ping" />
            )}
            {Array.from({ length: 10 }).map((_, idx) => (
              <g key={idx}>
                <rect x="4" y={26 + idx * 15} width="10" height="7" rx="1" fill="#eab308" />
                <rect x="156" y={26 + idx * 15} width="10" height="7" rx="1" fill="#eab308" />
              </g>
            ))}
            <rect x="64" y="170" width="42" height="22" rx="2" fill="url(#metal-usb-top)" stroke="#64748b" />
            <text x="85" y="132" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#f8fafc">ESP32 DevKit V1</text>
          </g>
        );
      }
      return renderUnoBoard3D(simState);
    }

    case 'potentiometer': {
      const potVal = simState.potentiometerValue ?? 512;
      const deg = -135 + (potVal / 1023) * 270;
      return (
        <g filter="url(#part-shadow-3d)">
          {/* PCB Thickness Bottom Shadow */}
          <rect x="0" y="3" width="76" height="72" rx="2" fill="#071a42" />
          {/* Royal Blue Square PCB */}
          <rect x="0" y="0" width="76" height="72" rx="2" fill="url(#pcb-blue-3d)" stroke="#3b82f6" strokeWidth="1" />
          {/* 4 Mounting Holes */}
          {[
            [7, 7],
            [69, 7],
            [7, 65],
            [69, 65],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="3.4" fill="#cbd5e1" />
              <circle cx={cx} cy={cy} r="2" fill="#09090b" />
            </g>
          ))}
          {/* Green/Dark 3-Pin Bottom Header (GND / SIG / VCC) */}
          <rect x="22" y="59" width="32" height="12" rx="1" fill="#0f172a" stroke="#334155" strokeWidth="0.7" />
          {['GND', 'SIG', 'VCC'].map((lbl, idx) => (
            <g key={lbl}>
              <rect x={26.5 + idx * 9} y="66" width="3" height="9" fill="url(#metal-silver)" />
              <circle cx={28 + idx * 9} cy="64" r="1.6" fill="#94a3b8" />
              <text x={28 + idx * 9} y="57" textAnchor="middle" fontSize="4.2" fontWeight="bold" fill="#dbeafe" fontFamily="monospace">
                {lbl}
              </text>
            </g>
          ))}
          {/* Raised 3D Metallic Rotary Dial Casting Shadow on PCB */}
          <circle cx="38" cy="33" r="22" fill="url(#pot-dial-3d)" stroke="#64748b" strokeWidth="1.2" filter="url(#knob-shadow-3d)" />
          <circle cx="38" cy="33" r="18" fill="none" stroke="#ffffff" strokeWidth="0.8" opacity="0.55" />
          {/* Rotating Dark Slot Line */}
          <g transform={`translate(38, 33) rotate(${deg})`} style={{ transition: 'transform 0.14s ease-out' }}>
            <line x1="0" y1="0" x2="0" y2="-16" stroke="#18181b" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="0" cy="-12" r="1.8" fill="#09090b" />
          </g>
          {/* Interactive - / + step controls if editable */}
          {onChangePotentiometer && (
            <g>
              <g
                onClick={(e) => {
                  e.stopPropagation();
                  onChangePotentiometer(Math.max(0, potVal - 128));
                }}
                className="cursor-pointer"
              >
                <rect x="2" y="25" width="11" height="14" rx="1.5" fill="#1e293b" stroke="#64748b" />
                <text x="7.5" y="35" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#f8fafc">-</text>
              </g>
              <g
                onClick={(e) => {
                  e.stopPropagation();
                  onChangePotentiometer(Math.min(1023, potVal + 128));
                }}
                className="cursor-pointer"
              >
                <rect x="63" y="25" width="11" height="14" rx="1.5" fill="#1e293b" stroke="#64748b" />
                <text x="68.5" y="35" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#f8fafc">+</text>
              </g>
            </g>
          )}
        </g>
      );
    }

    case 'led': {
      const c = comp.color || 'red';
      const intensity = isRunning ? (simState.leds?.[comp.id] ?? 0) : 0;
      const isLit = intensity > 0.05;
      const gradMap = {
        red: isLit ? 'url(#led-3d-red-on)' : 'url(#led-3d-red-off)',
        amber: isLit ? 'url(#led-3d-amber-on)' : 'url(#led-3d-amber-off)',
        green: isLit ? 'url(#led-3d-green-on)' : 'url(#led-3d-green-off)',
      };
      const glowMap = { red: '#ef4444', amber: '#f59e0b', green: '#22c55e' };
      const filterMap = { red: 'url(#red-glow)', amber: 'url(#amber-glow)', green: 'url(#green-glow)' };

      return (
        <g filter="url(#part-shadow-3d)">
          {/* Real Light Bloom Projection */}
          {isLit && (
            <circle
              cx="22"
              cy="20"
              r={22 + intensity * 18}
              fill={glowMap[c] || '#ef4444'}
              opacity={0.22 + intensity * 0.48}
              style={{ transition: 'all 0.14s ease-out' }}
            />
          )}
          {/* 3D Splayed Anode (+) Bent Leg & Cathode (-) Straight Leg */}
          <path d="M 17 36 L 14 44 L 16 56" fill="none" stroke="url(#metal-silver)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="27" y1="36" x2="28" y2="56" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />

          {/* 3D Beveled Epoxy Rim Skirt */}
          <ellipse cx="22" cy="34.5" rx="15" ry="4.5" fill={isLit ? glowMap[c] : '#2e0808'} opacity="0.85" />
          {/* 3D Translucent Capsule Dome */}
          <path
            d="M 10 34 L 10 18 A 12 12 0 0 1 34 18 L 34 34 Z"
            fill={gradMap[c] || gradMap.red}
            stroke={isLit ? '#ffffff' : 'rgba(255,255,255,0.22)'}
            strokeWidth="0.7"
            filter={isLit ? filterMap[c] : undefined}
          />
          {/* Internal Lead Frame (Anvil + Post Visible Inside) */}
          <path d="M 17 34 V 21 L 20 19 V 34" fill="rgba(255,255,255,0.24)" />
          <path d="M 27 34 V 20 H 23.5" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" fill="none" />
          {/* Crisp Curved Gloss Specular */}
          <path d="M 13.5 26 Q 13 14 19 10.5" fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round" opacity="0.65" />
          <text x="11" y="53" fontSize="5" fontWeight="bold" fill="#f87171">+</text>
          <text x="22" y="-5" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#cbd5e1">
            {c === 'amber' ? 'LED Kuning' : c === 'green' ? 'LED Hijau' : 'LED Merah'}
          </text>
        </g>
      );
    }

    case 'button': {
      const pressed = !!simState.buttonPressed;
      return (
        <g
          filter="url(#part-shadow-3d)"
          onClick={(e) => {
            e.stopPropagation();
            onToggleButton?.();
          }}
          className="cursor-pointer"
        >
          {/* 4 Bent Metallic Gull-Wing Legs */}
          <rect x="-4" y="10" width="8" height="4.5" rx="0.5" fill="url(#metal-silver)" />
          <rect x="54" y="10" width="8" height="4.5" rx="0.5" fill="url(#metal-silver)" />
          <rect x="-4" y="33" width="8" height="4.5" rx="0.5" fill="url(#metal-silver)" />
          <rect x="54" y="33" width="8" height="4.5" rx="0.5" fill="url(#metal-silver)" />
          {/* 3D Extruded Cream-White Lower Housing */}
          <rect x="3" y="5" width="52" height="43" rx="2" fill="#94a3b8" />
          {/* White Top Casing */}
          <rect x="3" y="2" width="52" height="42" rx="2" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
          {/* Stamped Metal Top Bezel Plate */}
          <rect x="7" y="6" width="44" height="34" rx="1.5" fill="url(#metal-usb-top)" stroke="#94a3b8" strokeWidth="0.7" />
          {/* 4 Brass Corner Eyelets */}
          {[
            [12, 11],
            [46, 11],
            [12, 35],
            [46, 35],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2.2" fill="#d97706" stroke="#78350f" strokeWidth="0.5" />
          ))}
          {/* 3D Cylindrical Plunger Base + Depressable Tactile Cap */}
          <ellipse cx="29" cy="25.5" rx="13.5" ry="12.5" fill="#14532d" />
          <circle
            cx="29"
            cy={pressed ? 24.5 : 22}
            r="12"
            fill={pressed ? '#f59e0b' : '#16a34a'}
            stroke="#86efac"
            strokeWidth="1"
            style={{ transition: 'all 0.08s ease' }}
          />
          <path d={`M 21 ${pressed ? 19 : 16.5} A 9 9 0 0 1 35 ${pressed ? 18 : 15.5}`} fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.5" />
          <text x="29" y="59" textAnchor="middle" fontSize="8" fontWeight="bold" fill={pressed ? '#fbbf24' : '#cbd5e1'}>
            {pressed ? 'Ditekan!' : 'Pushbutton'}
          </text>
        </g>
      );
    }

    case 'resistor':
      return (
        <g filter="url(#part-shadow-3d)">
          {/* Metallic Axial Leads */}
          <line x1="0" y1="14" x2="14" y2="14" stroke="url(#metal-silver)" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="60" y1="14" x2="74" y2="14" stroke="url(#metal-silver)" strokeWidth="2.8" strokeLinecap="round" />
          {/* 3D Ceramic Hourglass Body */}
          <path
            d="M 14 5.5 Q 21 5.5 24 8.5 H 50 Q 53 5.5 60 5.5 V 22.5 Q 53 22.5 50 19.5 H 24 Q 21 22.5 14 22.5 Z"
            fill="url(#resistor-3d-body)"
            stroke="#78350f"
            strokeWidth="0.8"
          />
          {/* Glossy Color Bands */}
          <rect x="19" y="6" width="4" height="16" fill="#dc2626" />
          <rect x="28.5" y="8.5" width="4" height="11" fill="#dc2626" />
          <rect x="37" y="8.5" width="4" height="11" fill="#78350f" />
          <rect x="51" y="6" width="3.5" height="16" fill="#facc15" />
          {/* Cylindrical Top Highlight Ridge */}
          <line x1="16" y1="8.2" x2="58" y2="8.2" stroke="#ffffff" strokeWidth="1.3" opacity="0.45" />
          <text x="37" y="34" textAnchor="middle" fontSize="8.2" fontWeight="bold" fill="#cbd5e1">
            Resistor 220Ω
          </text>
        </g>
      );

    case 'transistor': {
      const conducting = !!(
        isRunning &&
        (simState.leds?.[comp.id] > 0 || simState.leds?.['led-power'] > 0 || simState.buttonPressed || simState.leds?.D9 > 0)
      );
      return (
        <g filter="url(#part-shadow-3d)">
          {/* Three Spread Tinned Leads E, B, C */}
          <path d="M 18 35 L 14 48 V 58" fill="none" stroke="url(#metal-silver)" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="26" y1="35" x2="26" y2="58" stroke="url(#metal-silver)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 34 35 L 38 48 V 58" fill="none" stroke="url(#metal-silver)" strokeWidth="2.4" strokeLinecap="round" />
          {conducting && (
            <circle cx="26" cy="22" r="24" fill="#22c55e" opacity="0.22" className="animate-pulse" />
          )}
          {/* 3D TO-92 Molded Crown Dome + Flat Face */}
          <ellipse cx="26" cy="12" rx="15" ry="7" fill="#09090b" stroke="#52525b" strokeWidth="0.9" />
          <rect x="11" y="12" width="30" height="24" fill="#18181b" />
          <rect x="12" y="13" width="28" height="22" fill="#27272a" stroke={conducting ? '#4ade80' : '#3f3f46'} strokeWidth="0.8" />
          <path d="M 14 10 Q 26 6 38 10" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.32" />
          <text x="26" y="22.5" textAnchor="middle" fontSize="5.8" fontWeight="bold" fill="#e4e4e7" fontFamily="monospace">2N2222</text>
          <text x="26" y="30.5" textAnchor="middle" fontSize="4.8" fill="#94a3b8" fontFamily="monospace">NPN BJT</text>
          <text x="12" y="54" textAnchor="end" fontSize="5.2" fontWeight="bold" fill="#94a3b8">E</text>
          <text x="24" y="54" textAnchor="end" fontSize="5.2" fontWeight="bold" fill="#fbbf24">B</text>
          <text x="41" y="54" textAnchor="start" fontSize="5.2" fontWeight="bold" fill="#38bdf8">C</text>
          <text x="26" y="-4" textAnchor="middle" fontSize="8" fontWeight="bold" fill={conducting ? '#4ade80' : '#cbd5e1'}>
            {conducting ? 'Transistor ON' : 'Transistor 2N2222'}
          </text>
        </g>
      );
    }

    case 'tm1637': {
      const scoreStr = String(Math.max(0, Math.min(9999, simState.encoderValue ?? 12))).padStart(4, '0');
      const litColor = isRunning ? '#ff2a2a' : '#4a1214';
      const dimColor = '#1e1012';
      return (
        <g filter="url(#part-shadow-3d)">
          <rect x="0" y="3" width="120" height="66" rx="2" fill="#071a42" />
          <rect x="0" y="0" width="120" height="66" rx="2" fill="url(#pcb-blue-3d)" stroke="#3b82f6" strokeWidth="1" />
          {[
            [7, 7],
            [113, 7],
            [7, 59],
            [113, 59],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="3" fill="#eab308" />
              <circle cx={cx} cy={cy} r="2" fill="#09090b" />
            </g>
          ))}
          {/* Raised 3D Black 7-Segment Block */}
          <rect x="11" y="12" width="88" height="38" rx="1.5" fill="#050507" />
          <rect x="11" y="9.5" width="88" height="38" rx="1.5" fill="#0d0e12" stroke="#27272a" strokeWidth="1" />
          {renderSevenSegDigit(scoreStr[0], 16, 16.5, litColor, dimColor)}
          {renderSevenSegDigit(scoreStr[1], 35, 16.5, litColor, dimColor)}
          <circle cx="53.5" cy="23.5" r="1.6" fill={isRunning ? '#ff2a2a' : dimColor} />
          <circle cx="53.5" cy="32.5" r="1.6" fill={isRunning ? '#ff2a2a' : dimColor} />
          {renderSevenSegDigit(scoreStr[2], 59, 16.5, litColor, dimColor)}
          {renderSevenSegDigit(scoreStr[3], 78, 16.5, litColor, dimColor)}
          {['CLK', 'DIO', 'VCC', 'GND'].map((lbl, idx) => (
            <g key={lbl}>
              <rect x="108" y={17.5 + idx * 10} width="15" height="3" fill="url(#metal-silver)" />
              <text x="106" y={20.5 + idx * 10} textAnchor="end" fontSize="4.8" fontWeight="bold" fill="#dbeafe" fontFamily="monospace">
                {lbl}
              </text>
            </g>
          ))}
          <text x="55" y="59" textAnchor="middle" fontSize="7.2" fontWeight="bold" fill="#e0f2fe">4-Digit Display</text>
        </g>
      );
    }

    case 'oled': {
      const score = simState.encoderValue ?? 12;
      const jump = !!simState.buttonPressed;
      return (
        <g filter="url(#part-shadow-3d)">
          <rect x="0" y="3" width="98" height="94" rx="2" fill="#071a42" />
          <rect x="0" y="0" width="98" height="94" rx="2" fill="url(#pcb-blue-3d)" stroke="#3b82f6" strokeWidth="1" />
          {[
            [8, 8],
            [90, 8],
            [8, 86],
            [90, 86],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="3.2" fill="#eab308" />
              <circle cx={cx} cy={cy} r="1.9" fill="#09090b" />
            </g>
          ))}
          {['GND', 'VCC', 'SCL', 'SDA'].map((lbl, idx) => (
            <g key={lbl}>
              <circle cx={26 + idx * 14} cy="9" r="2.4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.7" />
              <circle cx={26 + idx * 14} cy="9" r="1.1" fill="#0f172a" />
              <text x={26 + idx * 14} y="18" textAnchor="middle" fontSize="4.6" fontWeight="bold" fill="#bfdbfe" fontFamily="monospace">
                {lbl}
              </text>
            </g>
          ))}
          <rect x="26" y="75" width="46" height="9" fill="#92400e" />
          <rect x="6" y="21" width="86" height="55" rx="1.5" fill="#030712" stroke="#334155" strokeWidth="1.5" />
          {isRunning && (
            <g>
              <rect x="8" y="23" width="82" height="11" fill="#0ea5e9" opacity="0.16" />
              <text x="12" y="31" fontSize="6.5" fontFamily="monospace" fontWeight="bold" fill="#38bdf8">PERMATA ARCADE</text>
              <text x="12" y="44" fontSize="8.2" fontFamily="monospace" fontWeight="bold" fill="#f8fafc">
                SCORE: {String(score).padStart(4, '0')}
              </text>
              <line x1="10" y1="69" x2="88" y2="69" stroke="#38bdf8" strokeWidth="1" />
              <rect x="20" y={jump ? 47 : 58} width="9" height="11" fill="#f8fafc" style={{ transition: 'y 0.16s ease-out' }} />
              <rect x="66" y="60" width="6" height="9" fill="#22c55e" />
            </g>
          )}
          <rect x="6" y="21" width="86" height="55" fill="url(#glass-sheen)" pointerEvents="none" />
          <text x="49" y="88" textAnchor="middle" fontSize="6.4" fontWeight="bold" fill="#93c5fd">SSD1306 128×64</text>
        </g>
      );
    }

    case 'encoder': {
      const val = simState.encoderValue ?? 12;
      const angle = (val * 18) % 360;
      return (
        <g filter="url(#part-shadow-3d)">
          <rect x="0" y="3" width="88" height="66" rx="2" fill="#09090b" />
          <rect x="0" y="0" width="88" height="66" rx="2" fill="url(#pcb-black-3d)" stroke="#3f3f46" strokeWidth="1.2" />
          <circle cx="7" cy="7" r="2.4" fill="#cbd5e1" />
          <circle cx="7" cy="7" r="1.4" fill="#09090b" />
          <circle cx="7" cy="59" r="2.4" fill="#cbd5e1" />
          <circle cx="7" cy="59" r="1.4" fill="#09090b" />
          {['CLK', 'DT', 'SW', '+', 'GND'].map((lbl, idx) => (
            <g key={lbl}>
              <rect x="81" y={9 + idx * 10} width="12" height="3" fill="url(#metal-silver)" />
              <text x="76" y={12 + idx * 10} textAnchor="end" fontSize="5" fontWeight="bold" fill="#e4e4e7" fontFamily="monospace">
                {lbl}
              </text>
            </g>
          ))}
          <rect x="14" y="14" width="38" height="38" rx="2" fill="url(#metal-usb-top)" stroke="#64748b" strokeWidth="1.2" />
          <circle cx="33" cy="33" r="15" fill="url(#pot-dial-3d)" stroke="#475569" strokeWidth="1.2" filter="url(#knob-shadow-3d)" />
          <circle
            cx="33"
            cy="33"
            r="11.5"
            fill="#3f3f46"
            stroke="#e4e4e7"
            strokeWidth="1.2"
            onClick={(e) => {
              e.stopPropagation();
              onToggleButton?.();
            }}
            className="cursor-pointer"
          />
          <line
            x1="33"
            y1="33"
            x2={33 + 9 * Math.cos((angle * Math.PI) / 180)}
            y2={33 + 9 * Math.sin((angle * Math.PI) / 180)}
            stroke="#facc15"
            strokeWidth="2.4"
            strokeLinecap="round"
            style={{ transition: 'all 0.12s ease-out' }}
          />
          {onRotateEncoder && (
            <>
              <g
                onClick={(e) => {
                  e.stopPropagation();
                  onRotateEncoder(-1);
                }}
                className="cursor-pointer"
              >
                <rect x="8" y="70" width="22" height="14" rx="2" fill="#272932" stroke="#52525b" />
                <text x="19" y="80" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f8fafc">-</text>
              </g>
              <g
                onClick={(e) => {
                  e.stopPropagation();
                  onRotateEncoder(1);
                }}
                className="cursor-pointer"
              >
                <rect x="36" y="70" width="22" height="14" rx="2" fill="#272932" stroke="#52525b" />
                <text x="47" y="80" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f8fafc">+</text>
              </g>
            </>
          )}
          <text x="33" y="-6" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#cbd5e1">KY-040</text>
        </g>
      );
    }

    case 'buzzer': {
      const active = !!simState.buzzerOn;
      return (
        <g filter="url(#part-shadow-3d)">
          <line x1="18" y1="54" x2="18" y2="62" stroke="url(#metal-silver)" strokeWidth="2.4" />
          <line x1="34" y1="54" x2="34" y2="62" stroke="url(#metal-silver)" strokeWidth="2.4" />
          <ellipse cx="28" cy="31" rx="26" ry="25" fill="#050507" />
          <circle cx="28" cy="28" r="26" fill="url(#pcb-black-3d)" stroke="#3f3f46" strokeWidth="1.6" />
          <circle cx="28" cy="28" r="20" fill="#18191f" stroke="#52525b" strokeWidth="0.8" />
          <circle cx="28" cy="28" r="6.5" fill="#09090b" stroke="#d4d4d8" strokeWidth="1.2" />
          <circle cx="28" cy="28" r="3" fill="#d97706" opacity="0.55" />
          <text x="17" y="16" fontSize="7" fontWeight="bold" fill="#d4d4d8">+</text>
          {active && (
            <>
              <circle cx="28" cy="28" r="30" fill="none" stroke="#c084fc" strokeWidth="2" opacity="0.8" className="animate-ping" />
              <circle cx="28" cy="28" r="35" fill="none" stroke="#a855f7" strokeWidth="1.2" opacity="0.5" />
            </>
          )}
          <text x="28" y="-6" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill={active ? '#d8b4fe' : '#cbd5e1'}>
            {active ? '♪ BEEP!' : 'Buzzer'}
          </text>
        </g>
      );
    }

    case 'ultrasonic': {
      const dist = simState.distanceCm ?? 60;
      const detected = dist < 30;
      return (
        <g filter="url(#part-shadow-3d)">
          <rect x="0" y="3" width="128" height="58" rx="2" fill="#071a42" />
          <rect x="0" y="0" width="128" height="58" rx="2" fill="url(#pcb-blue-3d)" stroke="#60a5fa" strokeWidth="1.2" />
          {[32, 96].map((cx, i) => (
            <g key={i}>
              <circle cx={cx} cy="29" r="18" fill="#475569" />
              <circle cx={cx} cy="27" r="18" fill="url(#pot-dial-3d)" stroke="#64748b" strokeWidth="1.4" />
              <circle cx={cx} cy="27" r="13" fill="#0f172a" />
              <circle cx={cx} cy="27" r="9" fill="none" stroke="#475569" strokeWidth="0.9" strokeDasharray="2 2" />
              <circle cx={cx} cy="27" r="4" fill="#334155" />
            </g>
          ))}
          <rect x="57" y="10" width="14" height="5" rx="2" fill="url(#metal-silver)" />
          {isRunning && (
            <path d="M 24 -4 Q 32 -10 40 -4" fill="none" stroke={detected ? '#4ade80' : '#38bdf8'} strokeWidth="1.8" className="animate-ping" />
          )}
          <text x="64" y="52" textAnchor="middle" fontSize="7.5" fontWeight="bold" fill="#dbeafe">HC-SR04</text>
          <text x="64" y="72" textAnchor="middle" fontSize="9.2" fontWeight="bold" fill={detected ? '#4ade80' : '#94a3b8'}>
            {dist.toFixed(1)} cm
          </text>
        </g>
      );
    }

    case 'servo': {
      const angle = simState.servoAngle ?? 0;
      return (
        <g filter="url(#part-shadow-3d)">
          <rect x="-6" y="29" width="88" height="10" rx="1" fill="#1e3a8a" />
          <rect x="0" y="18" width="76" height="40" rx="2" fill="#1d4ed8" />
          <rect x="0" y="15" width="76" height="40" rx="2" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.2" />
          <circle cx="24" cy="35" r="12" fill="#1e40af" />
          <circle cx="24" cy="35" r="10.5" fill="url(#pot-dial-3d)" stroke="#475569" strokeWidth="1" />
          <g
            transform={`translate(24, 35) rotate(${-angle})`}
            style={{ transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
            filter="url(#knob-shadow-3d)"
          >
            <rect x="-5" y="-5.5" width="72" height="11" rx="3" fill="#f8fafc" stroke="#ef4444" strokeWidth="1.3" />
            <rect x="15" y="-5.5" width="11" height="11" fill="#ef4444" />
            <rect x="39" y="-5.5" width="11" height="11" fill="#ef4444" />
            <circle cx="0" cy="0" r="3" fill="#94a3b8" />
          </g>
          <text x="38" y="70" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#cbd5e1">Servo: {angle}°</text>
        </g>
      );
    }

    case 'dht22': {
      const temp = simState.temperature ?? 27.0;
      const hum = simState.humidity ?? 60;
      return (
        <g filter="url(#part-shadow-3d)">
          <rect x="0" y="3" width="66" height="74" rx="2" fill="#94a3b8" />
          <rect x="0" y="0" width="66" height="74" rx="2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          <rect x="8" y="8" width="50" height="42" rx="1.5" fill="#e2e8f0" />
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 4 }).map((__, c) => (
              <rect key={`${r}-${c}`} x={13 + c * 11} y={13 + r * 9} width="7" height="5" fill="#334155" />
            ))
          )}
          <text x="33" y="64" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#0f172a">DHT22</text>
          <text x="33" y="86" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#38bdf8">
            {temp.toFixed(1)}°C • {Math.round(hum)}%
          </text>
        </g>
      );
    }

    case 'lcd1602': {
      const line1 = (simState.lcdLine1 || 'Permata IoT Lab ').slice(0, 16);
      const line2 = (simState.lcdLine2 || 'Siap Simulasi   ').slice(0, 16);
      return (
        <g filter="url(#part-shadow-3d)">
          <rect x="0" y="3" width="180" height="72" rx="2" fill="#052e16" />
          <rect x="0" y="0" width="180" height="72" rx="2" fill="#14532d" stroke="#22c55e" strokeWidth="1.4" />
          <rect x="8" y="8" width="164" height="56" rx="1.5" fill="#65a30d" stroke="#166534" strokeWidth="1.4" />
          <text x="14" y="29" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#052e16">{line1}</text>
          <text x="14" y="48" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#052e16">{line2}</text>
          <rect x="8" y="8" width="164" height="56" fill="url(#glass-sheen)" pointerEvents="none" />
          <text x="90" y="84" textAnchor="middle" fontSize="8.2" fontWeight="bold" fill="#94a3b8">LCD 16×2 I2C</text>
        </g>
      );
    }

    case 'relay': {
      const on = !!simState.relayOn && isRunning;
      return (
        <g filter="url(#part-shadow-3d)">
          <rect x="0" y="3" width="90" height="54" rx="2" fill="#09090b" />
          <rect x="0" y="0" width="90" height="54" rx="2" fill="url(#pcb-black-3d)" stroke={on ? '#22c55e' : '#475569'} strokeWidth="1.4" />
          <rect x="10" y="10" width="36" height="34" rx="1.5" fill="url(#pcb-blue-3d)" stroke="#60a5fa" strokeWidth="0.9" />
          <text x="28" y="29" textAnchor="middle" fontSize="5.5" fontWeight="bold" fill="#dbeafe">SRD-05V</text>
          <circle cx="66" cy="18" r="4.5" fill={on ? '#22c55e' : '#334155'} filter={on ? 'url(#green-glow)' : undefined} />
          <text x="66" y="34" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill={on ? '#86efac' : '#94a3b8'}>
            {on ? 'ON' : 'OFF'}
          </text>
          <g transform="translate(115, 27)">
            <circle cx="0" cy="0" r="19" fill="#0f172a" stroke={on ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
            <g className={on ? 'animate-spin' : ''} style={{ transformOrigin: '0px 0px', animationDuration: '0.45s' }}>
              <path d="M-3 -14 Q4 -10 2 0 Q-4 -6 -3 -14 Z" fill={on ? '#38bdf8' : '#64748b'} />
              <path d="M14 -3 Q10 4 0 2 Q6 -4 14 -3 Z" fill={on ? '#38bdf8' : '#64748b'} />
              <path d="M3 14 Q-4 10 -2 0 Q4 6 3 14 Z" fill={on ? '#38bdf8' : '#64748b'} />
              <path d="M-14 3 Q-10 -4 0 -2 Q-6 4 -14 3 Z" fill={on ? '#38bdf8' : '#64748b'} />
            </g>
            <circle cx="0" cy="0" r="3" fill="#e2e8f0" />
          </g>
        </g>
      );
    }

    case 'ldr': {
      const lux = simState.luxLevel ?? 450;
      const isDark = lux < 400;
      return (
        <g filter="url(#part-shadow-3d)">
          <circle cx="28" cy="30" r="24" fill="#92400e" />
          <circle cx="28" cy="28" r="24" fill={isDark ? '#1e293b' : '#fef08a'} stroke="#f59e0b" strokeWidth="1.8" />
          <path d="M12 24 L20 18 L28 28 L36 18 L44 26" stroke="#dc2626" strokeWidth="2.5" fill="none" />
          <text x="28" y="66" textAnchor="middle" fontSize="9.2" fontWeight="bold" fill="#fbbf24">LDR: {lux} lux</text>
        </g>
      );
    }

    default:
      return <rect x="0" y="0" width="80" height="44" rx="2" fill="#334155" />;
  }
}

/**
 * Miniature SVG Icon 3D untuk daftar Add Part dropdown menu (mirip Wokwi!)
 */
export function ComponentThumbnail3D({ type, color = 'red' }) {
  return (
    <svg viewBox="-6 -8 86 78" className="w-7 h-7 shrink-0 overflow-visible">
      <IotSvgDefs />
      <g transform="scale(0.62)">
        {renderComponent3D(
          { id: `thumb-${type}`, type, color, name: type },
          { running: true, leds: { [`thumb-${type}`]: 0.8 }, encoderValue: 88, potentiometerValue: 512, distanceCm: 25, servoAngle: 45, relayOn: false }
        )}
      </g>
    </svg>
  );
}
