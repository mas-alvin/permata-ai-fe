import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Plus,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Cable,
  Trash2,
} from 'lucide-react';
import { UNO_PIN_ANCHORS, ESP32_PIN_ANCHORS } from '../../data/iotTemplates';

const VIEW_W = 680;
const VIEW_H = 390;

// Classic 7-segment polygon definitions for digits 0-9 inside a 14x24 cell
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
 * Photo-accurate Wokwi Arduino Uno R3 (240x172)
 */
function renderUnoBoardSvg(simState) {
  const topLeftLabels = ['SCL', 'SDA', 'AREF', 'GND', '13', '12', '~11', '~10', '~9', '8'];
  const topRightLabels = ['7', '~6', '~5', '4', '~3', '2', 'TX→1', 'RX←0'];
  const pwrLabels = ['', 'IOREF', 'RESET', '3.3V', '5V', 'GND', 'GND', 'Vin'];
  const analogLabels = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];

  const isRunning = !!simState.running;
  const ledLOn = isRunning && (simState.leds?.['led-red'] > 0 || simState.leds?.D13 > 0 || simState.buzzerOn);
  const txOn = isRunning && (simState.buzzerOn || simState.buttonPressed || (simState.mqttHistory?.length ?? 0) > 0);

  return (
    <g>
      {/* Classic Arduino Uno PCB Body with Right Notches */}
      <path
        d="M 5 0 H 231 L 240 9 V 141 L 234 147 V 164 L 226 172 H 5 Q 0 172 0 166 V 6 Q 0 0 5 0 Z"
        fill="#00878F"
        stroke="#006066"
        strokeWidth="1.6"
      />
      {/* Subtle PCB Edge Inner Highlight */}
      <path
        d="M 6 1.5 H 230 L 238.5 10 V 140.5 L 232.5 146.5 V 163.5 L 225.5 170.5 H 6"
        fill="none"
        stroke="#00a6b0"
        strokeWidth="0.6"
        opacity="0.65"
      />

      {/* Copper Traces (Subtle Wokwi detail) */}
      <path d="M 100 15 V 42 H 130 V 88" fill="none" stroke="#00737a" strokeWidth="1.2" />
      <path d="M 168 158 V 132 H 152 V 114" fill="none" stroke="#00737a" strokeWidth="1.2" />

      {/* 4 Gold-rimmed Mounting Holes */}
      {[
        [15, 13],
        [223, 14],
        [15, 158],
        [222, 160],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="4.2" fill="#eab308" />
          <circle cx={cx} cy={cy} r="2.7" fill="#18181b" />
        </g>
      ))}

      {/* Top-Left Tactile RESET Switch (Silver casing + small Red button like Wokwi image) */}
      <g>
        <rect x="24" y="6" width="16" height="14" rx="1.5" fill="#d1d5db" stroke="#475569" strokeWidth="0.8" />
        <rect x="26" y="8" width="12" height="10" rx="1" fill="#e5e7eb" />
        <circle cx="32" cy="13" r="3" fill="#dc2626" stroke="#991b1b" strokeWidth="0.5" />
        <rect x="22" y="8" width="2" height="2.5" fill="#94a3b8" />
        <rect x="22" y="15.5" width="2" height="2.5" fill="#94a3b8" />
        <rect x="40" y="8" width="2" height="2.5" fill="#94a3b8" />
        <rect x="40" y="15.5" width="2" height="2.5" fill="#94a3b8" />
        <text x="50" y="25" fontSize="4" fontWeight="bold" fill="#e0f2fe" transform="rotate(-90 50 25)">
          RESET
        </text>
      </g>

      {/* Overhanging Silver USB Type-B Connector (Top-Left) */}
      <g>
        <rect x="-15" y="31" width="44" height="36" rx="1.5" fill="url(#metal-silver)" stroke="#6b7280" strokeWidth="1.2" />
        <rect x="-15" y="34" width="6" height="30" fill="#9ca3af" />
        <line x1="12" y1="31" x2="12" y2="67" stroke="#6b7280" strokeWidth="0.8" opacity="0.6" />
        <rect x="15" y="38" width="10" height="22" rx="1" fill="#cbd5e1" opacity="0.55" />
      </g>

      {/* ATmega16U2 USB-to-Serial IC + Silver 16MHz Crystal */}
      <g>
        <rect x="42" y="37" width="14" height="14" rx="1" fill="#18181b" stroke="#3f3f46" strokeWidth="0.7" />
        <rect x="33" y="55" width="18" height="7" rx="3.2" fill="url(#metal-silver)" stroke="#64748b" strokeWidth="0.7" />
        <rect x="64" y="69" width="16" height="6.5" rx="3" fill="url(#metal-silver)" stroke="#64748b" strokeWidth="0.7" />
      </g>

      {/* Overhanging Black DC Barrel Power Jack (Bottom-Left) */}
      <g>
        <rect x="-11" y="114" width="40" height="30" rx="1.5" fill="#111318" stroke="#27272a" strokeWidth="1.2" />
        <rect x="-11" y="121" width="6" height="16" fill="#27272a" />
        <rect x="20" y="118" width="7" height="22" fill="#1e293b" />
        {/* Voltage Regulator & Two Silver Electrolytic Capacitors */}
        <rect x="34" y="92" width="15" height="13" rx="1" fill="#18181b" stroke="#475569" strokeWidth="0.6" />
        <rect x="38" y="88" width="7" height="4" fill="#94a3b8" />
        <circle cx="42" cy="133" r="6.5" fill="url(#metal-silver)" stroke="#475569" strokeWidth="0.9" />
        <path d="M 35.5 133 A 6.5 6.5 0 0 1 42 126.5 V 139.5 A 6.5 6.5 0 0 1 35.5 133 Z" fill="#1e293b" opacity="0.45" />
        <circle cx="58" cy="133" r="6.5" fill="url(#metal-silver)" stroke="#475569" strokeWidth="0.9" />
        <path d="M 51.5 133 A 6.5 6.5 0 0 1 58 126.5 V 139.5 A 6.5 6.5 0 0 1 51.5 133 Z" fill="#1e293b" opacity="0.45" />
      </g>

      {/* TOP FEMALE PIN HEADER (10 pins left + 8 pins right) */}
      <rect x="63" y="2" width="82" height="13" rx="1" fill="#141518" stroke="#2d3038" strokeWidth="0.6" />
      <rect x="151" y="2" width="66" height="13" rx="1" fill="#141518" stroke="#2d3038" strokeWidth="0.6" />
      {topLeftLabels.map((lbl, i) => {
        const px = 68 + i * 8;
        return (
          <g key={lbl}>
            <rect x={px - 2.4} y="6" width="4.8" height="5.5" fill="#2d3139" stroke="#64748b" strokeWidth="0.4" />
            <rect x={px - 1} y="7.5" width="2" height="2.5" fill="#09090b" />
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
            <rect x={px - 2.4} y="6" width="4.8" height="5.5" fill="#2d3139" stroke="#64748b" strokeWidth="0.4" />
            <rect x={px - 1} y="7.5" width="2" height="2.5" fill="#09090b" />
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
      <line x1="100" y1="36" x2="213" y2="36" stroke="#ffffff" strokeWidth="0.6" opacity="0.8" />

      {/* BOTTOM FEMALE PIN HEADER (POWER 8 pins + ANALOG IN 6 pins) */}
      <rect x="87" y="157" width="66" height="13" rx="1" fill="#141518" stroke="#2d3038" strokeWidth="0.6" />
      <rect x="163" y="157" width="50" height="13" rx="1" fill="#141518" stroke="#2d3038" strokeWidth="0.6" />
      {pwrLabels.map((lbl, i) => {
        const px = 92 + i * 8;
        return (
          <g key={`pwr-${i}`}>
            <rect x={px - 2.4} y="160.5" width="4.8" height="5.5" fill="#2d3139" stroke="#64748b" strokeWidth="0.4" />
            <rect x={px - 1} y="162" width="2" height="2.5" fill="#09090b" />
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
            <rect x={px - 2.4} y="160.5" width="4.8" height="5.5" fill="#2d3139" stroke="#64748b" strokeWidth="0.4" />
            <rect x={px - 1} y="162" width="2" height="2.5" fill="#09090b" />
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
      <line x1="99" y1="131" x2="149" y2="131" stroke="#ffffff" strokeWidth="0.6" opacity="0.8" />
      <text x="124" y="128" fontSize="5.2" fontWeight="bold" fill="#ffffff" textAnchor="middle">
        POWER
      </text>
      <line x1="166" y1="131" x2="210" y2="131" stroke="#ffffff" strokeWidth="0.6" opacity="0.8" />
      <text x="188" y="128" fontSize="5.2" fontWeight="bold" fill="#ffffff" textAnchor="middle">
        ANALOG IN
      </text>

      {/* SMD Status LEDs (L, TX, RX on Left + ON on Right) */}
      <g>
        {/* L LED */}
        <rect x="74" y="45" width="5" height="3" rx="0.5" fill="#e2e8f0" />
        <rect
          x="75"
          y="45.4"
          width="3"
          height="2.2"
          fill={ledLOn ? '#fbbf24' : '#78350f'}
          filter={ledLOn ? 'url(#amber-glow)' : undefined}
        />
        {ledLOn && <circle cx="76.5" cy="46.5" r="7" fill="#fbbf24" opacity="0.32" />}
        <text x="70" y="48.5" fontSize="4.6" fontWeight="bold" fill="#ffffff" textAnchor="end">L</text>

        {/* TX LED */}
        <rect x="74" y="61" width="5" height="3" rx="0.5" fill="#e2e8f0" />
        <rect
          x="75"
          y="61.4"
          width="3"
          height="2.2"
          fill={txOn ? '#f59e0b' : '#451a03'}
          filter={txOn ? 'url(#amber-glow)' : undefined}
        />
        <text x="70" y="64.5" fontSize="4.6" fontWeight="bold" fill="#ffffff" textAnchor="end">TX</text>

        {/* RX LED */}
        <rect x="74" y="69" width="5" height="3" rx="0.5" fill="#e2e8f0" />
        <rect x="75" y="69.4" width="3" height="2.2" fill="#451a03" />
        <text x="70" y="72.5" fontSize="4.6" fontWeight="bold" fill="#ffffff" textAnchor="end">RX</text>

        {/* ON Green Power LED */}
        <rect x="198" y="64" width="5.5" height="3.2" rx="0.5" fill="#e2e8f0" />
        <rect
          x="199.2"
          y="64.4"
          width="3"
          height="2.4"
          fill={isRunning ? '#22c55e' : '#14532d'}
          filter={isRunning ? 'url(#green-glow)' : undefined}
        />
        {isRunning && <circle cx="200.7" cy="65.6" r="8" fill="#4ade80" opacity="0.28" />}
        <text x="207" y="67.5" fontSize="5" fontWeight="bold" fill="#ffffff">ON</text>
      </g>

      {/* Arduino Infinity Symbol + UNO + ARDUINO Silkscreen */}
      <g transform="translate(88, 53)">
        <rect x="-2" y="-3" width="34" height="19" rx="9" fill="#ffffff" opacity="0.96" />
        <circle cx="8" cy="6.5" r="5.5" fill="none" stroke="#00878F" strokeWidth="2.4" />
        <circle cx="20" cy="6.5" r="5.5" fill="none" stroke="#00878F" strokeWidth="2.4" />
        <text x="8" y="8.6" textAnchor="middle" fontSize="6.8" fontWeight="bold" fill="#00878F">-</text>
        <text x="20" y="9" textAnchor="middle" fontSize="6.8" fontWeight="bold" fill="#00878F">+</text>
        <text x="38" y="11" fontSize="13.5" fontWeight="900" fill="#ffffff" fontFamily="sans-serif" letterSpacing="0.5">
          UNO
        </text>
        <text x="0" y="29" fontSize="9.5" fontWeight="900" fill="#ffffff" fontFamily="sans-serif" letterSpacing="1.2">
          ARDUINO
        </text>
      </g>

      {/* 28-pin ATmega328P DIP IC inside Socket */}
      <g transform="translate(96, 98)">
        <rect x="-2" y="-3" width="118" height="25" rx="1.5" fill="#18181b" stroke="#3f3f46" strokeWidth="0.8" />
        {Array.from({ length: 14 }).map((_, idx) => (
          <g key={idx}>
            <rect x={4 + idx * 8} y="-6" width="3.5" height="3.5" fill="#cbd5e1" />
            <rect x={4 + idx * 8} y="21.5" width="3.5" height="3.5" fill="#cbd5e1" />
          </g>
        ))}
        <rect x="1" y="0" width="112" height="19" rx="1" fill="#09090b" stroke="#27272a" strokeWidth="0.8" />
        <path d="M 1 5.5 A 4.2 4.2 0 0 1 1 13.5" fill="#27272a" stroke="#52525b" />
        <text x="57" y="11.5" textAnchor="middle" fontSize="6.2" fill="#9ca3af" fontFamily="monospace">
          ATMEGA328P-PU
        </text>
      </g>

      {/* 6-Pin ICSP Header (Far Right Middle) */}
      <g transform="translate(218, 86)">
        <rect x="0" y="0" width="16" height="24" rx="1" fill="#18181b" stroke="#3f3f46" strokeWidth="0.7" />
        {[0, 1].map((col) =>
          [0, 1, 2].map((row) => (
            <circle key={`${col}-${row}`} cx={4.5 + col * 7} cy={4.5 + row * 7.5} r="1.8" fill="#cbd5e1" />
          ))
        )}
      </g>
    </g>
  );
}

function renderEsp32BoardSvg(simState) {
  const isRunning = !!simState.running;
  return (
    <g>
      <rect x="0" y="0" width="170" height="190" rx="6" fill="#16171d" stroke="#3f3f46" strokeWidth="1.8" />
      <rect x="35" y="-12" width="100" height="30" rx="2" fill="#27272a" stroke="#52525b" strokeWidth="1.2" />
      <path d="M48 4 h18 v8 h-12 v6 h22" stroke="#eab308" strokeWidth="2" fill="none" />
      <rect x="35" y="24" width="100" height="68" rx="3" fill="url(#metal-silver)" stroke="#a1a1aa" strokeWidth="1.4" />
      <text x="85" y="54" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#18181b">ESP-WROOM-32</text>
      <text x="85" y="68" textAnchor="middle" fontSize="7.5" fill="#3f3f46">Wi-Fi + BLE 240MHz</text>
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
      <rect x="64" y="170" width="42" height="22" rx="2" fill="url(#metal-silver)" stroke="#64748b" />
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
      const isLit = !!simState.running;
      const litColor = isLit ? '#ff2a2a' : '#4a1214';
      const dimColor = '#1e1012';
      return (
        <g>
          {/* Blue TM1637 PCB */}
          <rect x="0" y="0" width="120" height="66" rx="3" fill="url(#pcb-blue)" stroke="#1e40af" strokeWidth="1.4" />
          {[
            [7, 7],
            [113, 7],
            [7, 59],
            [113, 59],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2.8" fill="#18181b" stroke="#facc15" strokeWidth="0.9" />
          ))}
          {/* Smoked Black 7-Segment Module */}
          <rect x="11" y="10" width="88" height="38" rx="1.5" fill="#09090b" stroke="#27272a" strokeWidth="1" />
          {renderSevenSegDigit(scoreStr[0], 16, 17, litColor, dimColor)}
          {renderSevenSegDigit(scoreStr[1], 35, 17, litColor, dimColor)}
          {/* Colon dots */}
          <circle cx="53.5" cy="24" r="1.6" fill={isLit ? '#ff2a2a' : dimColor} />
          <circle cx="53.5" cy="33" r="1.6" fill={isLit ? '#ff2a2a' : dimColor} />
          {renderSevenSegDigit(scoreStr[2], 59, 17, litColor, dimColor)}
          {renderSevenSegDigit(scoreStr[3], 78, 17, litColor, dimColor)}

          {/* 4 Right Pins */}
          {['CLK', 'DIO', 'VCC', 'GND'].map((lbl, idx) => (
            <g key={lbl}>
              <rect x="108" y={17.5 + idx * 10} width="15" height="3" fill="url(#metal-silver)" />
              <text x="106" y={20.5 + idx * 10} textAnchor="end" fontSize="4.8" fontWeight="bold" fill="#dbeafe" fontFamily="monospace">
                {lbl}
              </text>
            </g>
          ))}
          <text x="55" y="59" textAnchor="middle" fontSize="7.2" fontWeight="bold" fill="#e0f2fe">
            4-Digit Display
          </text>
        </g>
      );
    }

    case 'oled': {
      const score = simState.encoderValue ?? 12;
      const jump = !!simState.buttonPressed;
      return (
        <g>
          <rect x="0" y="0" width="98" height="94" rx="3" fill="url(#pcb-blue)" stroke="#1d4ed8" strokeWidth="1.4" />
          {[
            [8, 8],
            [90, 8],
            [8, 86],
            [90, 86],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="3" fill="#18181b" stroke="#eab308" strokeWidth="1.1" />
          ))}
          {/* Top I2C Pins */}
          {['GND', 'VCC', 'SCL', 'SDA'].map((lbl, idx) => (
            <g key={lbl}>
              <circle cx={26 + idx * 14} cy="9" r="2.4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.7" />
              <circle cx={26 + idx * 14} cy="9" r="1.1" fill="#0f172a" />
              <text x={26 + idx * 14} y="18" textAnchor="middle" fontSize="4.6" fontWeight="bold" fill="#bfdbfe" fontFamily="monospace">
                {lbl}
              </text>
            </g>
          ))}
          {/* Copper Ribbon Cable */}
          <rect x="26" y="75" width="46" height="9" fill="#92400e" opacity="0.8" />
          {/* Jet Black OLED Screen */}
          <rect x="6" y="21" width="86" height="55" rx="1.5" fill="#030712" stroke="#334155" strokeWidth="1.5" />
          {simState.running && (
            <g>
              <rect x="8" y="23" width="82" height="11" fill="#0ea5e9" opacity="0.16" />
              <text x="12" y="31" fontSize="6.5" fontFamily="monospace" fontWeight="bold" fill="#38bdf8">
                PERMATA ARCADE
              </text>
              <text x="12" y="44" fontSize="8.2" fontFamily="monospace" fontWeight="bold" fill="#f8fafc">
                SCORE: {String(score).padStart(4, '0')}
              </text>
              <line x1="10" y1="69" x2="88" y2="69" stroke="#38bdf8" strokeWidth="1" />
              <rect
                x="20"
                y={jump ? 47 : 58}
                width="9"
                height="11"
                fill="#f8fafc"
                style={{ transition: 'y 0.16s ease-out' }}
              />
              <rect x="66" y="60" width="6" height="9" fill="#22c55e" />
            </g>
          )}
          <text x="49" y="88" textAnchor="middle" fontSize="6.4" fontWeight="bold" fill="#93c5fd">
            SSD1306 128×64
          </text>
        </g>
      );
    }

    case 'encoder': {
      const val = simState.encoderValue ?? 12;
      const angle = (val * 18) % 360;
      return (
        <g>
          <rect x="0" y="0" width="88" height="66" rx="3" fill="#141418" stroke="#3f3f46" strokeWidth="1.4" />
          <circle cx="7" cy="7" r="2.2" fill="#1f2937" stroke="#cbd5e1" strokeWidth="0.7" />
          <circle cx="7" cy="59" r="2.2" fill="#1f2937" stroke="#cbd5e1" strokeWidth="0.7" />
          {['CLK', 'DT', 'SW', '+', 'GND'].map((lbl, idx) => (
            <g key={lbl}>
              <rect x="81" y={9 + idx * 10} width="12" height="3" fill="url(#metal-silver)" />
              <text x="76" y={12 + idx * 10} textAnchor="end" fontSize="5" fontWeight="bold" fill="#e4e4e7" fontFamily="monospace">
                {lbl}
              </text>
            </g>
          ))}
          {/* Brushed Metallic Housing & Knurled Knob */}
          <rect x="14" y="14" width="38" height="38" rx="3" fill="url(#metal-silver)" stroke="#64748b" strokeWidth="1.2" />
          <circle cx="33" cy="33" r="15" fill="#d4d4d8" stroke="#52525b" strokeWidth="1.2" />
          <circle
            cx="33"
            cy="33"
            r="12"
            fill="#3f3f46"
            stroke="#e4e4e7"
            strokeWidth="1.4"
            onClick={(e) => {
              e.stopPropagation();
              onToggleButton?.();
            }}
            className="cursor-pointer"
          />
          <line
            x1="33"
            y1="33"
            x2={33 + 9.5 * Math.cos((angle * Math.PI) / 180)}
            y2={33 + 9.5 * Math.sin((angle * Math.PI) / 180)}
            stroke="#facc15"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ transition: 'all 0.12s ease-out' }}
          />
          {/* Tactile - / + Dial Controls */}
          <g
            onClick={(e) => {
              e.stopPropagation();
              onRotateEncoder?.(-1);
            }}
            className="cursor-pointer"
          >
            <rect x="8" y="70" width="22" height="14" rx="2" fill="#272932" stroke="#52525b" />
            <text x="19" y="80" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f8fafc">-</text>
          </g>
          <g
            onClick={(e) => {
              e.stopPropagation();
              onRotateEncoder?.(1);
            }}
            className="cursor-pointer"
          >
            <rect x="36" y="70" width="22" height="14" rx="2" fill="#272932" stroke="#52525b" />
            <text x="47" y="80" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f8fafc">+</text>
          </g>
          <text x="33" y="-6" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#cbd5e1">KY-040</text>
        </g>
      );
    }

    case 'buzzer': {
      const active = !!simState.buzzerOn;
      return (
        <g>
          <line x1="18" y1="54" x2="18" y2="62" stroke="#cbd5e1" strokeWidth="2.4" />
          <line x1="34" y1="54" x2="34" y2="62" stroke="#cbd5e1" strokeWidth="2.4" />
          <circle cx="28" cy="28" r="26" fill="#111216" stroke="#3f3f46" strokeWidth="2" />
          <circle cx="28" cy="28" r="20" fill="#1e2028" stroke="#52525b" strokeWidth="0.8" />
          <circle cx="28" cy="28" r="6.5" fill="#09090b" stroke="#d4d4d8" strokeWidth="1.2" />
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

    case 'resistor':
      return (
        <g>
          {/* Metallic Copper Leads */}
          <line x1="0" y1="14" x2="14" y2="14" stroke="#d1d5db" strokeWidth="2.6" />
          <line x1="60" y1="14" x2="74" y2="14" stroke="#d1d5db" strokeWidth="2.6" />
          {/* Authentic Dog-Bone Axial Ceramic Body */}
          <path
            d="M 14 6 Q 21 6 24 8.5 H 50 Q 53 6 60 6 V 22 Q 53 22 50 19.5 H 24 Q 21 22 14 22 Z"
            fill="url(#resistor-tan)"
            stroke="#b45309"
            strokeWidth="1"
          />
          {/* Color Bands: Red - Red - Brown - Gold (220Ω) */}
          <rect x="20" y="6.5" width="4" height="15" fill="#dc2626" />
          <rect x="29" y="8.5" width="4" height="11" fill="#dc2626" />
          <rect x="37" y="8.5" width="4" height="11" fill="#78350f" />
          <rect x="51" y="6.5" width="3.5" height="15" fill="#eab308" />
          {/* Glossy Highlight */}
          <line x1="16" y1="9" x2="58" y2="9" stroke="#ffffff" strokeWidth="1" opacity="0.4" />
          <text x="37" y="34" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#cbd5e1">
            220Ω
          </text>
        </g>
      );

    case 'transistor': {
      const conducting = !!(
        simState.running &&
        (simState.leds?.[comp.id] > 0 || simState.leds?.['led-power'] > 0 || simState.buttonPressed || simState.leds?.D9 > 0)
      );
      return (
        <g>
          {/* Three Tinned Metallic Leads: E, B, C */}
          <line x1="14" y1="36" x2="14" y2="58" stroke="#d1d5db" strokeWidth="2.4" />
          <line x1="26" y1="36" x2="26" y2="58" stroke="#d1d5db" strokeWidth="2.4" />
          <line x1="38" y1="36" x2="38" y2="58" stroke="#d1d5db" strokeWidth="2.4" />
          {/* Active Electron Conduction Pulse */}
          {conducting && (
            <circle cx="26" cy="22" r="24" fill="#22c55e" opacity="0.22" className="animate-pulse" />
          )}
          {/* TO-92 Molded Epoxy Semi-Cylinder Body */}
          <path
            d="M 10 36 V 14 A 16 12 0 0 1 42 14 V 36 Z"
            fill="#18181b"
            stroke={conducting ? '#4ade80' : '#52525b'}
            strokeWidth="1.4"
          />
          {/* Beveled Flat Front Face */}
          <rect x="12" y="13" width="28" height="23" rx="1" fill="#27272a" />
          <text x="26" y="22" textAnchor="middle" fontSize="5.8" fontWeight="bold" fill="#e4e4e7" fontFamily="monospace">
            2N2222
          </text>
          <text x="26" y="30" textAnchor="middle" fontSize="5" fill="#94a3b8" fontFamily="monospace">
            NPN BJT
          </text>
          {/* Pin Labels E - B - C */}
          <text x="14" y="54" textAnchor="end" fontSize="5.2" fontWeight="bold" fill="#94a3b8">E</text>
          <text x="24" y="54" textAnchor="end" fontSize="5.2" fontWeight="bold" fill="#fbbf24">B</text>
          <text x="41" y="54" textAnchor="start" fontSize="5.2" fontWeight="bold" fill="#38bdf8">C</text>
          <text x="26" y="-4" textAnchor="middle" fontSize="8" fontWeight="bold" fill={conducting ? '#4ade80' : '#cbd5e1'}>
            {conducting ? 'Transistor ON' : 'Transistor 2N2222'}
          </text>
        </g>
      );
    }

    case 'led': {
      const colorMap = {
        red: { grad: 'led-red-grad', glow: '#ef4444', off: '#5c1414', filter: 'url(#red-glow)' },
        amber: { grad: 'led-amber-grad', glow: '#f59e0b', off: '#5c380a', filter: 'url(#amber-glow)' },
        green: { grad: 'led-green-grad', glow: '#22c55e', off: '#0f4222', filter: 'url(#green-glow)' },
      };
      const palette = colorMap[comp.color || 'red'] || colorMap.red;
      const intensity = simState.running ? (simState.leds?.[comp.id] ?? 0) : 0;
      const isLit = intensity > 0.05;

      return (
        <g>
          {/* Realistic Ambient Bloom When Lit */}
          {isLit && (
            <circle
              cx="22"
              cy="22"
              r={20 + intensity * 16}
              fill={palette.glow}
              opacity={0.22 + intensity * 0.45}
              style={{ transition: 'all 0.14s ease-out' }}
            />
          )}
          {/* Metallic Legs (+ Anode bent longer / - Cathode straight) */}
          <line x1="16" y1="38" x2="16" y2="56" stroke="#cbd5e1" strokeWidth="2.4" />
          <line x1="28" y1="38" x2="28" y2="56" stroke="#94a3b8" strokeWidth="2.4" />
          {/* 5mm Translucent Epoxy Dome */}
          <path
            d="M 10 35 L 10 18 A 12 12 0 0 1 34 18 L 34 35 Z"
            fill={isLit ? `url(#${palette.grad})` : palette.off}
            stroke={isLit ? '#ffffff' : '#64748b'}
            strokeWidth="0.9"
            filter={isLit ? palette.filter : undefined}
            style={{ transition: 'fill 0.14s ease' }}
          />
          {/* Internal Lead Frame Visible Inside LED Dome */}
          <path d="M 16 35 V 22 L 19 20 V 35" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
          <path d="M 27 35 V 21 H 24" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
          {/* Glossy Specular Highlight */}
          <path d="M 14 26 Q 13 15 19 11" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
          {/* Base Flange */}
          <rect x="7" y="34" width="30" height="5" rx="1" fill={isLit ? palette.glow : palette.off} stroke="#475569" strokeWidth="0.7" />
          <text x="13" y="51" fontSize="5" fontWeight="bold" fill="#f87171">+</text>
          <text x="22" y="-5" textAnchor="middle" fontSize="8.2" fontWeight="bold" fill="#cbd5e1">
            {comp.color === 'amber' ? 'LED Kuning' : comp.color === 'green' ? 'LED Hijau' : 'LED Merah'}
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
          {/* 4 Gull-Wing Metallic Pins */}
          <rect x="-3" y="10" width="6" height="4" fill="#cbd5e1" />
          <rect x="55" y="10" width="6" height="4" fill="#cbd5e1" />
          <rect x="-3" y="34" width="6" height="4" fill="#cbd5e1" />
          <rect x="55" y="34" width="6" height="4" fill="#cbd5e1" />
          {/* Tactile Switch Housing & Brushed Steel Bezel */}
          <rect x="3" y="2" width="52" height="44" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
          <rect x="7" y="6" width="44" height="36" rx="1.5" fill="url(#metal-silver)" />
          <circle cx="12" cy="11" r="2" fill="#334155" />
          <circle cx="46" cy="11" r="2" fill="#334155" />
          <circle cx="12" cy="37" r="2" fill="#334155" />
          <circle cx="46" cy="37" r="2" fill="#334155" />
          {/* 3D Depressable Plunger Cap */}
          <circle cx="29" cy="25" r="13.5" fill="#7f1d1d" />
          <circle
            cx="29"
            cy={pressed ? 25 : 23}
            r="12"
            fill={pressed ? '#f59e0b' : '#dc2626'}
            stroke="#fca5a5"
            strokeWidth="1.2"
            style={{ transition: 'all 0.08s ease' }}
          />
          <path d="M 22 18 A 9 9 0 0 1 34 17" fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.45" />
          <text x="29" y="59" textAnchor="middle" fontSize="8.2" fontWeight="bold" fill={pressed ? '#fbbf24' : '#cbd5e1'}>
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
          <rect x="0" y="0" width="128" height="58" rx="3" fill="url(#pcb-blue)" stroke="#60a5fa" strokeWidth="1.4" />
          {/* Dual Metallic Transducers with Acoustic Mesh */}
          {[32, 96].map((cx, i) => (
            <g key={i}>
              <circle cx={cx} cy="27" r="18" fill="url(#metal-silver)" stroke="#475569" strokeWidth="1.8" />
              <circle cx={cx} cy="27" r="13" fill="#0f172a" />
              <circle cx={cx} cy="27" r="9" fill="none" stroke="#475569" strokeWidth="0.8" strokeDasharray="2 2" />
              <circle cx={cx} cy="27" r="4" fill="#334155" />
            </g>
          ))}
          <rect x="57" y="10" width="14" height="5" rx="2" fill="#e2e8f0" />
          {/* Animated Sonar Waves */}
          {simState.running && (
            <path
              d="M 24 -4 Q 32 -10 40 -4"
              fill="none"
              stroke={detected ? '#4ade80' : '#38bdf8'}
              strokeWidth="1.8"
              className="animate-ping"
            />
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
        <g>
          <rect x="-6" y="28" width="88" height="10" rx="1" fill="#1d4ed8" />
          <rect x="0" y="16" width="76" height="40" rx="2" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.4" />
          <circle cx="24" cy="36" r="11" fill="#f8fafc" stroke="#475569" strokeWidth="1.2" />
          <g
            transform={`translate(24, 36) rotate(${-angle})`}
            style={{ transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
          >
            <rect x="-5" y="-5.5" width="72" height="11" rx="3" fill="#f8fafc" stroke="#ef4444" strokeWidth="1.3" />
            <rect x="15" y="-5.5" width="11" height="11" fill="#ef4444" />
            <rect x="39" y="-5.5" width="11" height="11" fill="#ef4444" />
            <circle cx="0" cy="0" r="3" fill="#94a3b8" />
          </g>
          <text x="38" y="70" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#cbd5e1">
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
          <rect x="0" y="0" width="66" height="74" rx="2" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" />
          <rect x="8" y="8" width="50" height="42" rx="1.5" fill="#e2e8f0" />
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 4 }).map((__, c) => (
              <rect key={`${r}-${c}`} x={13 + c * 11} y={13 + r * 9} width="7" height="5" fill="#475569" />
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
        <g>
          <rect x="0" y="0" width="180" height="72" rx="2" fill="#14532d" stroke="#22c55e" strokeWidth="1.8" />
          <rect x="8" y="8" width="164" height="56" rx="1.5" fill="#65a30d" stroke="#166534" strokeWidth="1.5" />
          <text x="14" y="29" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#052e16">{line1}</text>
          <text x="14" y="48" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#052e16">{line2}</text>
          <text x="90" y="84" textAnchor="middle" fontSize="8.2" fontWeight="bold" fill="#94a3b8">LCD 16×2 I2C</text>
        </g>
      );
    }

    case 'relay': {
      const on = !!simState.relayOn && !!simState.running;
      return (
        <g>
          <rect x="0" y="0" width="90" height="54" rx="2" fill="#1e293b" stroke={on ? '#22c55e' : '#475569'} strokeWidth="1.6" />
          <rect x="10" y="10" width="36" height="34" rx="1.5" fill="#2563eb" stroke="#60a5fa" strokeWidth="0.8" />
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
        <g>
          <circle cx="28" cy="28" r="24" fill={isDark ? '#1e293b' : '#fef08a'} stroke="#f59e0b" strokeWidth="2" />
          <path d="M12 24 L20 18 L28 28 L36 18 L44 26" stroke="#dc2626" strokeWidth="2.5" fill="none" />
          <text x="28" y="66" textAnchor="middle" fontSize="9.2" fontWeight="bold" fill="#fbbf24">LDR: {lux} lux</text>
        </g>
      );
    }

    default:
      return <rect x="0" y="0" width="80" height="44" rx="2" fill="#334155" />;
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
  // DIY Sandbox props
  diyMode = false,
  wiringMode = false,
  onToggleWiringMode,
  pendingPin,
  onPinClick,
  onMoveComponent,
  selectedWireIndex,
  onSelectWire,
  onDeleteWire,
  onDeleteComponent,
}) {
  const svgRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const [draggingComp, setDraggingComp] = useState(null);
  const [cursorWorld, setCursorWorld] = useState(null);

  const screenToWorld = useCallback((clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const worldPt = pt.matrixTransform(ctm.inverse());
    // Adjust for inner zoom/pan transform
    return {
      x: (worldPt.x - pan.x) / zoom,
      y: (worldPt.y - pan.y) / zoom,
    };
  }, [zoom, pan]);

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((z) => Math.max(0.5, Math.min(2.2, Number((z + delta).toFixed(2)))));
  };

  const handleSvgMouseDown = (e) => {
    if (e.button !== 0) return;
    setIsPanning(true);
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handleSvgMouseMove = (e) => {
    if (wiringMode && pendingPin) {
      setCursorWorld(screenToWorld(e.clientX, e.clientY));
    }

    if (draggingComp && diyMode) {
      const pos = screenToWorld(e.clientX, e.clientY);
      const nextX = Math.round(pos.x - draggingComp.offsetX);
      const nextY = Math.round(pos.y - draggingComp.offsetY);
      onMoveComponent?.(draggingComp.id, nextX, nextY);
      return;
    }

    if (isPanning) {
      const dx = (e.clientX - panStartRef.current.x) * (1 / Math.max(zoom, 0.5));
      const dy = (e.clientY - panStartRef.current.y) * (1 / Math.max(zoom, 0.5));
      setPan({
        x: Math.round(panStartRef.current.panX + dx * 0.65),
        y: Math.round(panStartRef.current.panY + dy * 0.65),
      });
    }
  };

  const handleSvgMouseUp = () => {
    setIsPanning(false);
    setDraggingComp(null);
  };

  useEffect(() => {
    window.addEventListener('mouseup', handleSvgMouseUp);
    return () => window.removeEventListener('mouseup', handleSvgMouseUp);
  }, []);

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Compute all clickable pin anchors when in DIY mode
  const allPinHotspots = useMemo(() => {
    if (!diyMode) return [];
    const list = [];
    for (const comp of template.components) {
      if (comp.type === 'board') {
        const anchors = comp.name.toLowerCase().includes('esp32')
          ? ESP32_PIN_ANCHORS
          : UNO_PIN_ANCHORS;
        for (const p of anchors) {
          list.push({
            compId: comp.id,
            pinId: p.id,
            label: `${comp.name.includes('ESP32') ? 'ESP32' : 'Uno'}:${p.id}`,
            x: comp.x + p.dx,
            y: comp.y + p.dy,
          });
        }
      } else if (comp.pinAnchors) {
        for (const p of comp.pinAnchors) {
          list.push({
            compId: comp.id,
            pinId: p.id,
            label: `${comp.name.split(' ')[0]}:${p.label}`,
            x: comp.x + p.dx,
            y: comp.y + p.dy,
          });
        }
      }
    }
    return list;
  }, [diyMode, template.components]);

  return (
    <div className="relative w-full h-full min-h-[360px] bg-[#242424] border border-[#34363f] rounded overflow-hidden select-none">
      {/* Top-Left Compact Controls (Square/Slightly Rounded Web Buttons) */}
      <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleRun}
          className={`h-8 px-2.5 rounded flex items-center gap-1.5 text-xs font-semibold shadow transition-colors cursor-pointer ${
            simState.running
              ? 'bg-[#22c55e] hover:bg-[#16a34a] text-white'
              : 'bg-amber-600 hover:bg-amber-500 text-white'
          }`}
          title={simState.running ? 'Jeda Simulasi' : 'Jalankan Simulasi'}
        >
          {simState.running ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          <span className="hidden sm:inline">{simState.running ? 'Running' : 'Run'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenTemplatesModal}
          className="w-8 h-8 rounded bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow transition-colors cursor-pointer"
          title="Pilih Template Proyek IoT"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={onReset}
          className="w-8 h-8 rounded bg-[#33353f] hover:bg-[#434654] text-zinc-200 flex items-center justify-center shadow transition-colors cursor-pointer"
          title="Reset Simulasi"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        {diyMode && (
          <button
            type="button"
            onClick={onToggleWiringMode}
            className={`h-8 px-2.5 rounded flex items-center gap-1.5 text-xs font-semibold border shadow transition-colors cursor-pointer ${
              wiringMode
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-[#2f313b] hover:bg-[#3c3f4c] text-slate-200 border-[#454856]'
            }`}
            title="Klik pin sumber lalu pin tujuan untuk menyambung kabel"
          >
            <Cable className="w-3.5 h-3.5" />
            <span>{wiringMode ? 'Wiring Aktif' : 'Pasang Kabel'}</span>
          </button>
        )}
      </div>

      {/* Top-Right Zoom & Reset Pan Controls */}
      <div className="absolute top-2.5 right-2.5 z-20 flex items-center bg-[#18191f]/90 border border-[#383a46] rounded shadow overflow-hidden">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
          className="w-7 h-7 flex items-center justify-center text-slate-300 hover:bg-[#2a2c36] hover:text-white cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="px-2 h-7 text-[11px] font-mono text-slate-200 hover:bg-[#2a2c36] border-x border-[#383a46] cursor-pointer"
          title="Reset Zoom 100%"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
          className="w-7 h-7 flex items-center justify-center text-slate-300 hover:bg-[#2a2c36] hover:text-white cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="w-7 h-7 flex items-center justify-center text-slate-300 hover:bg-[#2a2c36] hover:text-white border-l border-[#383a46] cursor-pointer"
          title="Fit & Tengah Canvas"
        >
          <Maximize2 className="w-3 h-3" />
        </button>
      </div>

      {/* Delete Selected Component / Wire Action in DIY Mode */}
      {diyMode && (selectedComponentId || selectedWireIndex !== null) && (
        <div className="absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1.5">
          {selectedWireIndex !== null && (
            <button
              type="button"
              onClick={() => onDeleteWire?.(selectedWireIndex)}
              className="px-2.5 py-1 rounded bg-red-600/90 hover:bg-red-600 text-white text-[11px] font-semibold flex items-center gap-1 shadow cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Hapus Kabel</span>
            </button>
          )}
          {selectedComponentId && !selectedComponentId.startsWith('board-') && (
            <button
              type="button"
              onClick={() => onDeleteComponent?.(selectedComponentId)}
              className="px-2.5 py-1 rounded bg-red-600/90 hover:bg-red-600 text-white text-[11px] font-semibold flex items-center gap-1 shadow cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Hapus Komponen</span>
            </button>
          )}
        </div>
      )}

      {/* Interactive SVG Canvas */}
      <svg
        ref={svgRef}
        className={`w-full h-full min-h-[360px] ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        onWheel={handleWheel}
        onMouseDown={handleSvgMouseDown}
        onMouseMove={handleSvgMouseMove}
      >
        <defs>
          <pattern id="wokwi-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="0.7" fill="rgba(255,255,255,0.09)" />
          </pattern>

          {/* Realistic Metallic & PCB Gradients */}
          <linearGradient id="metal-silver" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
          <linearGradient id="pcb-blue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e40af" />
            <stop offset="100%" stopColor="#172554" />
          </linearGradient>
          <linearGradient id="resistor-tan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="50%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>

          {/* Radial Glowing LED Gradients */}
          <radialGradient id="led-red-grad" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fecaca" />
            <stop offset="45%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </radialGradient>
          <radialGradient id="led-amber-grad" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="45%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
          <radialGradient id="led-green-grad" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#bbf7d0" />
            <stop offset="45%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#15803d" />
          </radialGradient>

          {/* Glow Bloom Filters */}
          <filter id="red-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="amber-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="green-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="blue-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="seg-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width={VIEW_W} height={VIEW_H} fill="url(#wokwi-grid)" />

        {/* Zoom + Pan Transform Group */}
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Orthogonal Wires */}
          {(template.wires || []).map((wire, idx) => {
            const isWireSel = diyMode && selectedWireIndex === idx;
            return (
              <g
                key={idx}
                onClick={(e) => {
                  if (!diyMode) return;
                  e.stopPropagation();
                  onSelectWire?.(idx);
                }}
                className={diyMode ? 'cursor-pointer' : ''}
              >
                {isWireSel && (
                  <polyline
                    points={wire.points || ''}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="5.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.7"
                  />
                )}
                <polyline
                  points={wire.points || ''}
                  fill="none"
                  stroke={wire.color}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.94"
                />
              </g>
            );
          })}

          {/* Rubber-band Orthogonal Preview While Connecting Wire */}
          {diyMode && wiringMode && pendingPin && cursorWorld && (
            <polyline
              points={`${pendingPin.x},${pendingPin.y} ${Math.round((pendingPin.x + cursorWorld.x) / 2)},${pendingPin.y} ${Math.round((pendingPin.x + cursorWorld.x) / 2)},${cursorWorld.y} ${cursorWorld.x},${cursorWorld.y}`}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          )}

          {/* Components */}
          {template.components.map((comp) => {
            const isSelected = selectedComponentId === comp.id;
            const boxW = comp.type === 'board' ? 256 : comp.type === 'lcd1602' ? 196 : 134;
            const boxH = comp.type === 'board' ? 186 : comp.type === 'oled' ? 108 : 96;
            return (
              <g
                key={comp.id}
                transform={`translate(${comp.x}, ${comp.y})`}
                onMouseDown={(e) => {
                  if (diyMode && !wiringMode && e.button === 0) {
                    e.stopPropagation();
                    const pos = screenToWorld(e.clientX, e.clientY);
                    setDraggingComp({
                      id: comp.id,
                      offsetX: pos.x - comp.x,
                      offsetY: pos.y - comp.y,
                    });
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectComponent?.(comp);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelectComponent?.(comp);
                  onComponentContextMenu?.(e, comp);
                }}
                className={diyMode && !wiringMode ? 'cursor-move' : 'cursor-context-menu'}
              >
                {isSelected && (
                  <rect
                    x="-7"
                    y="-7"
                    width={boxW}
                    height={boxH}
                    rx="3"
                    fill="rgba(59, 130, 246, 0.08)"
                    stroke="#60a5fa"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                )}
                {renderComponentVisual(comp, simState, onToggleButton, onRotateEncoder)}
              </g>
            );
          })}

          {/* Interactive Pin Hotspots for DIY Wiring Mode */}
          {diyMode &&
            allPinHotspots.map((pin) => {
              const isStart = pendingPin?.compId === pin.compId && pendingPin?.pinId === pin.pinId;
              return (
                <g
                  key={`${pin.compId}-${pin.pinId}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onPinClick?.(pin);
                  }}
                  className="cursor-crosshair"
                >
                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r={wiringMode ? 4.2 : 2.6}
                    fill={isStart ? '#facc15' : wiringMode ? '#38bdf8' : 'rgba(56, 189, 248, 0.35)'}
                    stroke="#09090b"
                    strokeWidth="0.9"
                  />
                  <title>{pin.label}</title>
                </g>
              );
            })}
        </g>
      </svg>

      {/* Bottom Right-Click & DIY Tip */}
      <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded bg-[#18191f]/90 border border-[#383a46] text-[10px] text-zinc-300 pointer-events-none">
        {diyMode ? (
          <span>
            <strong className="text-amber-400">Mode Rakit:</strong> Seret komponen, klik{' '}
            <strong className="text-sky-400">Pasang Kabel</strong> untuk sambung pin, atau klik kanan tanya AI
          </span>
        ) : (
          <span>
            <strong className="text-amber-400">Klik kanan</strong> komponen/kode • Scroll mouse untuk{' '}
            <strong className="text-sky-400">Zoom</strong>
          </span>
        )}
      </div>
    </div>
  );
}
