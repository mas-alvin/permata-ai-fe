import React from 'react';
import { Play, Pause, Plus, RotateCcw } from 'lucide-react';

/**
 * Authentic Wokwi-style Arduino Uno R3 & ESP32 PCB + Interactive Components.
 */
function renderUnoBoardSvg(simState) {
  const topLabelsLeft = ['SCL', 'SDA', 'AREF', 'GND', '13', '12', '~11', '~10', '~9', '8'];
  const topLabelsRight = ['7', '~6', '~5', '4', '~3', '2', 'TX→1', 'RX←0'];
  const pwrLabels = ['IOREF', 'RST', '3.3V', '5V', 'GND', 'GND', 'Vin'];
  const analogLabels = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];

  const isRunning = !!simState.running;
  const ledLOn = isRunning && (simState.leds?.['led-red'] > 0 || simState.leds?.red > 0);

  return (
    <g>
      {/* Classic Arduino Uno Teal-Blue PCB with Notched Right Edge */}
      <path
        d="M 10 0 H 192 L 200 8 V 115 L 194 121 V 137 L 188 145 H 10 Q 0 145 0 135 V 10 Q 0 0 10 0 Z"
        fill="#00878F"
        stroke="#00666C"
        strokeWidth="1.8"
      />

      {/* Mounting Holes */}
      <circle cx="15" cy="14" r="3.5" fill="#1f2937" stroke="#eab308" strokeWidth="1.2" />
      <circle cx="176" cy="14" r="3.5" fill="#1f2937" stroke="#eab308" strokeWidth="1.2" />
      <circle cx="15" cy="130" r="3.5" fill="#1f2937" stroke="#eab308" strokeWidth="1.2" />
      <circle cx="184" cy="130" r="3.5" fill="#1f2937" stroke="#eab308" strokeWidth="1.2" />

      {/* Red Reset Button (Top-Left) */}
      <rect x="22" y="10" width="16" height="14" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
      <circle cx="30" cy="17" r="4" fill="#dc2626" />

      {/* Silver USB Type-B Connector (Upper-Left) */}
      <rect x="-14" y="34" width="38" height="32" rx="2" fill="#d1d5db" stroke="#6b7280" strokeWidth="1.5" />
      <rect x="-14" y="39" width="6" height="22" fill="#9ca3af" />

      {/* Black DC Barrel Power Jack (Lower-Left) */}
      <rect x="-10" y="96" width="34" height="26" rx="2" fill="#111827" stroke="#374151" strokeWidth="1.5" />

      {/* Voltage Regulator & Capacitors */}
      <rect x="28" y="88" width="14" height="14" rx="1.5" fill="#1f2937" />
      <circle cx="34" cy="116" r="6" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
      <circle cx="50" cy="116" r="6" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />

      {/* 16MHz Silver Crystal */}
      <rect x="44" y="42" width="16" height="7" rx="3.5" fill="#e5e7eb" stroke="#9ca3af" />

      {/* Top Female Pin Header (Digital + PWM) */}
      <rect x="54" y="2" width="73" height="12" rx="1.5" fill="#111827" />
      <rect x="129" y="2" width="58" height="12" rx="1.5" fill="#111827" />
      {topLabelsLeft.map((lbl, i) => {
        const px = 60 + i * 7;
        return (
          <g key={lbl}>
            <rect x={px - 2} y="5" width="4" height="5" fill="#374151" stroke="#9ca3af" strokeWidth="0.4" />
            <text
              x={px}
              y="22"
              fontSize="4.6"
              fill="#ffffff"
              textAnchor="middle"
              fontFamily="monospace"
              transform={`rotate(-90 ${px} 22)`}
            >
              {lbl}
            </text>
          </g>
        );
      })}
      {topLabelsRight.map((lbl, i) => {
        const px = 133 + i * 7;
        return (
          <g key={lbl}>
            <rect x={px - 2} y="5" width="4" height="5" fill="#374151" stroke="#9ca3af" strokeWidth="0.4" />
            <text
              x={px}
              y="22"
              fontSize="4.6"
              fill="#ffffff"
              textAnchor="middle"
              fontFamily="monospace"
              transform={`rotate(-90 ${px} 22)`}
            >
              {lbl}
            </text>
          </g>
        );
      })}
      <text x="135" y="34" fontSize="5.2" fontWeight="bold" fill="#e0f2fe" textAnchor="middle">
        DIGITAL (PWM ~)
      </text>

      {/* Bottom Female Pin Header (POWER + ANALOG IN) */}
      <rect x="70" y="131" width="52" height="12" rx="1.5" fill="#111827" />
      <rect x="136" y="131" width="44" height="12" rx="1.5" fill="#111827" />
      {pwrLabels.map((lbl, i) => {
        const px = 74 + i * 7;
        return (
          <g key={`${lbl}-${i}`}>
            <rect x={px - 2} y="134" width="4" height="5" fill="#374151" stroke="#9ca3af" strokeWidth="0.4" />
            <text
              x={px}
              y="124"
              fontSize="4.4"
              fill="#ffffff"
              textAnchor="middle"
              fontFamily="monospace"
              transform={`rotate(-90 ${px} 124)`}
            >
              {lbl}
            </text>
          </g>
        );
      })}
      {analogLabels.map((lbl, i) => {
        const px = 140 + i * 7;
        return (
          <g key={lbl}>
            <rect x={px - 2} y="134" width="4" height="5" fill="#374151" stroke="#9ca3af" strokeWidth="0.4" />
            <text
              x={px}
              y="124"
              fontSize="4.6"
              fill="#ffffff"
              textAnchor="middle"
              fontFamily="monospace"
              transform={`rotate(-90 ${px} 124)`}
            >
              {lbl}
            </text>
          </g>
        );
      })}
      <text x="96" y="113" fontSize="5" fontWeight="bold" fill="#e0f2fe" textAnchor="middle">POWER</text>
      <text x="158" y="113" fontSize="5" fontWeight="bold" fill="#e0f2fe" textAnchor="middle">ANALOG IN</text>

      {/* Arduino Infinity Logo & Silkscreen */}
      <g transform="translate(68, 52)">
        <circle cx="8" cy="8" r="6" fill="none" stroke="#ffffff" strokeWidth="2.2" />
        <circle cx="20" cy="8" r="6" fill="none" stroke="#ffffff" strokeWidth="2.2" />
        <text x="8" y="10" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#ffffff">-</text>
        <text x="20" y="10.5" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#ffffff">+</text>
      </g>
      <text x="104" y="64" fontSize="11" fontWeight="bold" fill="#ffffff" fontFamily="sans-serif">UNO</text>
      <text x="68" y="76" fontSize="6.5" fontWeight="bold" fill="#e0f2fe" letterSpacing="1">ARDUINO</text>

      {/* Status LEDs (L, TX, RX, ON) */}
      <circle cx="52" cy="56" r="2.2" fill={ledLOn ? '#fbbf24' : '#78350f'} />
      <text x="46" y="57.5" fontSize="4.5" fill="#ffffff" textAnchor="end">L</text>
      <circle cx="52" cy="65" r="2.2" fill={isRunning ? '#f59e0b' : '#451a03'} />
      <text x="46" y="66.5" fontSize="4.5" fill="#ffffff" textAnchor="end">TX</text>
      <circle cx="52" cy="73" r="2.2" fill="#451a03" />
      <text x="46" y="74.5" fontSize="4.5" fill="#ffffff" textAnchor="end">RX</text>

      <circle cx="164" cy="63" r="2.6" fill={isRunning ? '#22c55e' : '#14532d'} />
      <text x="170" y="64.5" fontSize="4.8" fill="#ffffff">ON</text>

      {/* 28-pin ATmega328P DIP Chip */}
      <g transform="translate(86, 86)">
        {Array.from({ length: 14 }).map((_, idx) => (
          <g key={idx}>
            <rect x={4 + idx * 6.5} y="-3" width="3" height="3" fill="#cbd5e1" />
            <rect x={4 + idx * 6.5} y="18" width="3" height="3" fill="#cbd5e1" />
          </g>
        ))}
        <rect x="0" y="0" width="96" height="18" rx="2" fill="#18181b" stroke="#3f3f46" strokeWidth="1" />
        <path d="M 0 5 A 4 4 0 0 1 0 13" fill="#27272a" stroke="#52525b" />
        <text x="48" y="11" textAnchor="middle" fontSize="5.5" fill="#9ca3af" fontFamily="monospace">
          ATMEGA328P-PU
        </text>
      </g>
    </g>
  );
}

function renderEsp32BoardSvg(simState) {
  const isRunning = !!simState.running;
  return (
    <g>
      <rect x="0" y="0" width="170" height="190" rx="8" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
      <rect x="35" y="-12" width="100" height="30" rx="4" fill="#27272a" stroke="#52525b" strokeWidth="1.5" />
      <path d="M48 4 h18 v8 h-12 v6 h22" stroke="#eab308" strokeWidth="2" fill="none" />
      <rect x="35" y="24" width="100" height="68" rx="4" fill="#d4d4d8" stroke="#a1a1aa" strokeWidth="1.5" />
      <text x="85" y="54" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#27272a">ESP-WROOM-32</text>
      <text x="85" y="68" textAnchor="middle" fontSize="7.5" fill="#52525b">Wi-Fi + BLE 240MHz</text>
      <circle cx="148" cy="32" r="4.5" fill={isRunning && simState.wifiConnected ? '#38bdf8' : '#334155'} />
      {isRunning && simState.wifiConnected && (
        <circle cx="148" cy="32" r="9" fill="#38bdf8" opacity="0.25" className="animate-ping" />
      )}
      {Array.from({ length: 10 }).map((_, idx) => (
        <g key={idx}>
          <rect x="5" y={26 + idx * 15} width="9" height="7" rx="1" fill="#fbbf24" />
          <rect x="156" y={26 + idx * 15} width="9" height="7" rx="1" fill="#fbbf24" />
        </g>
      ))}
      <rect x="64" y="170" width="42" height="22" rx="3" fill="#94a3b8" stroke="#64748b" />
      <text x="85" y="132" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#f8fafc">ESP32 DevKit V1</text>
    </g>
  );
}

function renderComponentVisual(comp, simState, onToggleButton, onRotateEncoder) {
  switch (comp.type) {
    case 'board':
      return comp.name.toLowerCase().includes('esp32')
        ? renderEsp32BoardSvg(simState)
        : renderUnoBoardSvg(simState);

    case 'tm1637': {
      const scoreStr = String(Math.max(0, Math.min(9999, simState.encoderValue ?? 12))).padStart(4, '0');
      return (
        <g>
          {/* Blue TM1637 PCB */}
          <rect x="0" y="0" width="110" height="58" rx="3" fill="#1d4ed8" stroke="#1e40af" strokeWidth="1.5" />
          {/* Mounting Holes */}
          <circle cx="7" cy="7" r="2.5" fill="#1e293b" stroke="#facc15" strokeWidth="0.8" />
          <circle cx="103" cy="7" r="2.5" fill="#1e293b" stroke="#facc15" strokeWidth="0.8" />
          <circle cx="7" cy="51" r="2.5" fill="#1e293b" stroke="#facc15" strokeWidth="0.8" />
          <circle cx="103" cy="51" r="2.5" fill="#1e293b" stroke="#facc15" strokeWidth="0.8" />
          {/* Black Display Module */}
          <rect x="12" y="10" width="80" height="32" rx="2" fill="#09090b" stroke="#27272a" />
          <text
            x="52"
            y="34"
            textAnchor="middle"
            fontSize="21"
            fontFamily="monospace"
            fontWeight="bold"
            letterSpacing="3"
            fill={simState.running ? '#ef4444' : '#7f1d1d'}
          >
            {scoreStr.slice(0, 2)}:{scoreStr.slice(2, 4)}
          </text>
          {/* 4 Right Pins */}
          {['CLK', 'DIO', 'VCC', 'GND'].map((lbl, idx) => (
            <g key={lbl}>
              <rect x="97" y={17 + idx * 10} width="14" height="3" fill="#e5e7eb" />
              <text x="95" y={20 + idx * 10} textAnchor="end" fontSize="4.5" fill="#dbeafe">{lbl}</text>
            </g>
          ))}
          <text x="55" y="53" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#dbeafe">4-Digit Display</text>
        </g>
      );
    }

    case 'oled': {
      const score = simState.encoderValue ?? 12;
      const jump = !!simState.buttonPressed;
      return (
        <g>
          {/* Blue SSD1306 PCB */}
          <rect x="0" y="0" width="96" height="92" rx="4" fill="#1e3a8a" stroke="#1d4ed8" strokeWidth="1.5" />
          {/* 4 Gold Mounting Holes */}
          <circle cx="8" cy="8" r="3" fill="#1f2937" stroke="#eab308" strokeWidth="1.2" />
          <circle cx="88" cy="8" r="3" fill="#1f2937" stroke="#eab308" strokeWidth="1.2" />
          <circle cx="8" cy="84" r="3" fill="#1f2937" stroke="#eab308" strokeWidth="1.2" />
          <circle cx="88" cy="84" r="3" fill="#1f2937" stroke="#eab308" strokeWidth="1.2" />
          {/* Top 4 I2C Pins */}
          {['GND', 'VCC', 'SCL', 'SDA'].map((lbl, idx) => (
            <g key={lbl}>
              <circle cx={26 + idx * 14} cy="9" r="2.2" fill="#e2e8f0" stroke="#94a3b8" />
              <text x={26 + idx * 14} y="18" textAnchor="middle" fontSize="4.5" fill="#bfdbfe">{lbl}</text>
            </g>
          ))}
          {/* OLED Glass Screen */}
          <rect x="6" y="21" width="84" height="54" rx="2" fill="#030712" stroke="#334155" strokeWidth="1.5" />
          {simState.running && (
            <g>
              <text x="12" y="33" fontSize="7" fontFamily="monospace" fill="#38bdf8">PERMATA ARCADE</text>
              <text x="12" y="44" fontSize="8" fontFamily="monospace" fontWeight="bold" fill="#f8fafc">
                SCORE: {String(score).padStart(4, '0')}
              </text>
              {/* Ground & Pixel Dino */}
              <line x1="10" y1="68" x2="86" y2="68" stroke="#38bdf8" strokeWidth="1" />
              <rect x="20" y={jump ? 48 : 57} width="9" height="11" rx="1.5" fill="#f8fafc" />
              <rect x="64" y="59" width="6" height="9" fill="#22c55e" />
            </g>
          )}
          <text x="48" y="86" textAnchor="middle" fontSize="6.5" fill="#93c5fd">SSD1306 128×64</text>
        </g>
      );
    }

    case 'encoder': {
      const val = simState.encoderValue ?? 12;
      const angle = (val * 18) % 360;
      return (
        <g>
          {/* Black KY-040 PCB */}
          <rect x="0" y="0" width="82" height="62" rx="4" fill="#18181b" stroke="#3f3f46" strokeWidth="1.5" />
          {/* 5 Right Pins */}
          {['CLK', 'DT', 'SW', '+', 'GND'].map((lbl, idx) => (
            <g key={lbl}>
              <rect x="78" y={9 + idx * 10} width="12" height="3" fill="#e5e7eb" />
              <text x="74" y={12 + idx * 10} textAnchor="end" fontSize="5" fill="#e4e4e7" fontFamily="monospace">
                {lbl}
              </text>
            </g>
          ))}
          {/* Metallic Shaft & Dial */}
          <rect x="14" y="13" width="36" height="36" rx="4" fill="#d4d4d8" stroke="#71717a" strokeWidth="1.5" />
          <circle
            cx="32"
            cy="31"
            r="13"
            fill="#52525b"
            stroke="#e4e4e7"
            strokeWidth="1.5"
            onClick={(e) => {
              e.stopPropagation();
              onToggleButton?.();
            }}
            className="cursor-pointer"
          />
          <line
            x1="32"
            y1="31"
            x2={32 + 10 * Math.cos((angle * Math.PI) / 180)}
            y2={31 + 10 * Math.sin((angle * Math.PI) / 180)}
            stroke="#facc15"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Interactive - / + buttons below encoder */}
          <g
            onClick={(e) => {
              e.stopPropagation();
              onRotateEncoder?.(-1);
            }}
            className="cursor-pointer"
          >
            <rect x="6" y="66" width="22" height="14" rx="4" fill="#334155" stroke="#64748b" />
            <text x="17" y="76" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f8fafc">-</text>
          </g>
          <g
            onClick={(e) => {
              e.stopPropagation();
              onRotateEncoder?.(1);
            }}
            className="cursor-pointer"
          >
            <rect x="34" y="66" width="22" height="14" rx="4" fill="#334155" stroke="#64748b" />
            <text x="45" y="76" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f8fafc">+</text>
          </g>
          <text x="32" y="-6" textAnchor="middle" fontSize="8" fill="#cbd5e1">KY-040</text>
        </g>
      );
    }

    case 'buzzer': {
      const active = !!simState.buzzerOn;
      return (
        <g>
          <circle cx="28" cy="28" r="26" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
          <circle cx="28" cy="28" r="20" fill="#27272a" />
          <circle cx="28" cy="28" r="6" fill="#09090b" stroke="#d4d4d8" strokeWidth="1" />
          <line x1="16" y1="54" x2="16" y2="62" stroke="#cbd5e1" strokeWidth="2.5" />
          <line x1="30" y1="54" x2="30" y2="62" stroke="#cbd5e1" strokeWidth="2.5" />
          {active && (
            <circle cx="28" cy="28" r="32" fill="none" stroke="#a855f7" strokeWidth="2" className="animate-ping" />
          )}
          <text x="28" y="-6" textAnchor="middle" fontSize="8.5" fill={active ? '#c084fc' : '#cbd5e1'}>
            {active ? 'BEEP!' : 'Buzzer'}
          </text>
        </g>
      );
    }

    case 'resistor':
      return (
        <g>
          <line x1="0" y1="14" x2="15" y2="14" stroke="#94a3b8" strokeWidth="3" />
          <line x1="55" y1="14" x2="70" y2="14" stroke="#94a3b8" strokeWidth="3" />
          <rect x="15" y="5" width="40" height="18" rx="6" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
          <rect x="23" y="5" width="4" height="18" fill="#dc2626" />
          <rect x="31" y="5" width="4" height="18" fill="#dc2626" />
          <rect x="39" y="5" width="4" height="18" fill="#78350f" />
          <rect x="47" y="5" width="3" height="18" fill="#eab308" />
          <text x="35" y="34" textAnchor="middle" fontSize="9" fill="#cbd5e1">220Ω</text>
        </g>
      );

    case 'led': {
      const colorMap = {
        red: { on: '#ef4444', off: '#7f1d1d', glow: 'rgba(239,68,68,0.65)' },
        amber: { on: '#f59e0b', off: '#78350f', glow: 'rgba(245,158,11,0.65)' },
        green: { on: '#22c55e', off: '#14532d', glow: 'rgba(34,197,94,0.65)' },
      };
      const palette = colorMap[comp.color || 'red'] || colorMap.red;
      const intensity = simState.leds?.[comp.id] ?? 0;
      const isLit = intensity > 0.05;

      return (
        <g>
          {isLit && (
            <circle cx="22" cy="22" r={20 + intensity * 12} fill={palette.glow} opacity={0.3 + intensity * 0.5} />
          )}
          <path
            d="M10 34 L10 18 A12 12 0 0 1 34 18 L34 34 Z"
            fill={isLit ? palette.on : palette.off}
            stroke="#e2e8f0"
            strokeWidth="1.5"
          />
          <rect x="7" y="34" width="30" height="6" rx="2" fill={isLit ? palette.on : palette.off} />
          <line x1="16" y1="40" x2="16" y2="55" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="28" y1="40" x2="28" y2="55" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="22" y="-5" textAnchor="middle" fontSize="8.5" fill="#cbd5e1">
            {comp.color === 'amber' ? 'Kuning' : comp.color === 'green' ? 'Hijau' : 'Merah'}
          </text>
        </g>
      );
    }

    case 'button': {
      const pressed = !!simState.buttonPressed;
      return (
        <g
          onClick={(e) => {
            e.stopPropagation();
            onToggleButton?.();
          }}
          className="cursor-pointer"
        >
          <rect x="0" y="0" width="56" height="46" rx="8" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="10" cy="10" r="2.5" fill="#94a3b8" />
          <circle cx="46" cy="10" r="2.5" fill="#94a3b8" />
          <circle cx="10" cy="36" r="2.5" fill="#94a3b8" />
          <circle cx="46" cy="36" r="2.5" fill="#94a3b8" />
          <circle
            cx="28"
            cy="23"
            r={pressed ? 11 : 13}
            fill={pressed ? '#f59e0b' : '#ef4444'}
            stroke="#fca5a5"
            strokeWidth="1.5"
          />
          <text x="28" y="60" textAnchor="middle" fontSize="8.5" fill="#cbd5e1">
            {pressed ? 'Ditekan!' : 'Push Button'}
          </text>
        </g>
      );
    }

    case 'ultrasonic': {
      const dist = simState.distanceCm ?? 60;
      const detected = dist < 30;
      return (
        <g>
          <rect x="0" y="0" width="128" height="58" rx="6" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1.5" />
          <circle cx="32" cy="27" r="18" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <circle cx="32" cy="27" r="12" fill="#0f172a" />
          <circle cx="96" cy="27" r="18" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <circle cx="96" cy="27" r="12" fill="#0f172a" />
          <text x="64" y="52" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#dbeafe">HC-SR04</text>
          <text x="64" y="72" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={detected ? '#4ade80' : '#94a3b8'}>
            {dist.toFixed(1)} cm
          </text>
        </g>
      );
    }

    case 'servo': {
      const angle = simState.servoAngle ?? 0;
      return (
        <g>
          <rect x="0" y="16" width="76" height="40" rx="5" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.5" />
          <circle cx="24" cy="36" r="10" fill="#f8fafc" stroke="#64748b" />
          <g transform={`translate(24, 36) rotate(${-angle})`}>
            <rect x="-4" y="-6" width="72" height="10" rx="5" fill="#f8fafc" stroke="#ef4444" strokeWidth="1.5" />
            <rect x="16" y="-6" width="12" height="10" fill="#ef4444" />
            <rect x="40" y="-6" width="12" height="10" fill="#ef4444" />
          </g>
          <text x="38" y="70" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#cbd5e1">
            Servo: {angle}°
          </text>
        </g>
      );
    }

    case 'dht22': {
      const temp = simState.temperature ?? 27.0;
      const hum = simState.humidity ?? 60;
      return (
        <g>
          <rect x="0" y="0" width="66" height="74" rx="5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="8" y="8" width="50" height="42" rx="3" fill="#e2e8f0" />
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 4 }).map((__, c) => (
              <rect key={`${r}-${c}`} x={13 + c * 11} y={13 + r * 9} width="7" height="5" rx="1" fill="#64748b" />
            ))
          )}
          <text x="33" y="64" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#0f172a">DHT22</text>
          <text x="33" y="86" textAnchor="middle" fontSize="8.5" fill="#38bdf8">
            {temp.toFixed(1)}°C • {Math.round(hum)}%
          </text>
        </g>
      );
    }

    case 'lcd1602': {
      const line1 = (simState.lcdLine1 || 'Permata IoT Lab ').slice(0, 16);
      const line2 = (simState.lcdLine2 || 'Siap Simulasi   ').slice(0, 16);
      return (
        <g>
          <rect x="0" y="0" width="180" height="72" rx="5" fill="#14532d" stroke="#22c55e" strokeWidth="2" />
          <rect x="10" y="10" width="160" height="52" rx="3" fill="#65a30d" />
          <text x="16" y="30" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#052e16">{line1}</text>
          <text x="16" y="49" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#052e16">{line2}</text>
          <text x="90" y="85" textAnchor="middle" fontSize="8.5" fill="#94a3b8">LCD 16×2 I2C</text>
        </g>
      );
    }

    case 'relay': {
      const on = !!simState.relayOn;
      return (
        <g>
          <rect x="0" y="0" width="90" height="54" rx="5" fill="#1e293b" stroke={on ? '#22c55e' : '#475569'} strokeWidth="2" />
          <rect x="10" y="10" width="36" height="34" rx="3" fill="#2563eb" />
          <circle cx="66" cy="18" r="5" fill={on ? '#22c55e' : '#334155'} />
          <text x="66" y="34" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill={on ? '#86efac' : '#94a3b8'}>
            {on ? 'ON' : 'OFF'}
          </text>
          <g transform="translate(115, 27)">
            <circle cx="0" cy="0" r="19" fill="#0f172a" stroke={on ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
            <g className={on ? 'animate-spin' : ''} style={{ transformOrigin: '0px 0px', animationDuration: '0.8s' }}>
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
        <g>
          <circle cx="28" cy="28" r="24" fill={isDark ? '#1e293b' : '#fef08a'} stroke="#f59e0b" strokeWidth="2" />
          <path d="M12 24 L20 18 L28 28 L36 18 L44 26" stroke="#dc2626" strokeWidth="2.5" fill="none" />
          <text x="28" y="66" textAnchor="middle" fontSize="9.5" fill="#fbbf24">LDR: {lux} lux</text>
        </g>
      );
    }

    default:
      return <rect x="0" y="0" width="80" height="44" rx="6" fill="#334155" />;
  }
}

export default function IotSimulatorCanvas({
  template,
  simState,
  selectedComponentId,
  onSelectComponent,
  onComponentContextMenu,
  onToggleButton,
  onRotateEncoder,
  onToggleRun,
  onOpenTemplatesModal,
  onReset,
}) {
  return (
    <div className="relative w-full h-full min-h-[370px] bg-[#242424] border border-white/10 overflow-hidden select-none">
      {/* Wokwi-style Top-Left Floating Action Buttons */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleRun}
          className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer ${
            simState.running
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
          }`}
          title={simState.running ? 'Jeda Simulasi' : 'Jalankan Simulasi'}
        >
          {simState.running ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={onOpenTemplatesModal}
          className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
          title="Pilih Template Proyek IoT / Komponen"
        >
          <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={onReset}
          className="w-9 h-9 rounded-full bg-zinc-700 hover:bg-zinc-600 text-zinc-200 flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
          title="Reset Simulasi"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Orthogonal Circuit Canvas */}
      <svg className="w-full h-full min-h-[370px]" viewBox="0 0 580 355" preserveAspectRatio="xMidYMid meet">
        {/* Subtle dark workbench dots/grid */}
        <defs>
          <pattern id="wokwi-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="12" r="0.8" fill="rgba(255,255,255,0.08)" />
          </pattern>
        </defs>
        <rect width="580" height="355" fill="url(#wokwi-grid)" />

        {/* Orthogonal Manhattan-Routed Colored Wires */}
        {(template.wires || []).map((wire, idx) => {
          const pts = wire.points || '';
          return (
            <polyline
              key={idx}
              points={pts}
              fill="none"
              stroke={wire.color}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.92"
            />
          );
        })}

        {/* Interactive Components */}
        {template.components.map((comp) => {
          const isSelected = selectedComponentId === comp.id;
          const boxW = comp.type === 'board' ? 216 : comp.type === 'lcd1602' ? 196 : 124;
          const boxH = comp.type === 'board' ? 161 : comp.type === 'oled' ? 106 : 90;
          return (
            <g
              key={comp.id}
              transform={`translate(${comp.x}, ${comp.y})`}
              onClick={() => onSelectComponent?.(comp)}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSelectComponent?.(comp);
                onComponentContextMenu?.(e, comp);
              }}
              className="cursor-context-menu"
            >
              {isSelected && (
                <rect
                  x="-8"
                  y="-8"
                  width={boxW}
                  height={boxH}
                  rx="6"
                  fill="rgba(59, 130, 246, 0.08)"
                  stroke="#60a5fa"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />
              )}
              {renderComponentVisual(comp, simState, onToggleButton, onRotateEncoder)}
            </g>
          );
        })}
      </svg>

      {/* Bottom Right-Click Tip */}
      <div className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded-md bg-black/60 border border-white/10 text-[10px] text-zinc-300 backdrop-blur-xs pointer-events-none">
        <span className="text-amber-400 font-semibold">Klik kanan</span> komponen atau kode untuk tanya Permata AI
      </div>
    </div>
  );
}
