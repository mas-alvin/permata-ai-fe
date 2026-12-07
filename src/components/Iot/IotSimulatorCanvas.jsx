import React from 'react';

function renderBoardSvg(comp, simState, isRunning) {
  const isEsp32 = comp.name.toLowerCase().includes('esp32');
  if (isEsp32) {
    return (
      <g>
        {/* ESP32 PCB */}
        <rect x="0" y="0" width="185" height="205" rx="10" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
        {/* Wi-Fi Antenna */}
        <rect x="42" y="-12" width="100" height="32" rx="4" fill="#27272a" stroke="#52525b" strokeWidth="1.5" />
        <path d="M55 4 h18 v8 h-12 v6 h22" stroke="#eab308" strokeWidth="2" fill="none" />
        {/* RF Shield */}
        <rect x="42" y="25" width="100" height="72" rx="4" fill="#d4d4d8" stroke="#a1a1aa" strokeWidth="1.5" />
        <text x="92" y="57" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#27272a">ESP-WROOM-32</text>
        <text x="92" y="72" textAnchor="middle" fontSize="8" fill="#52525b">Wi-Fi + BLE 240MHz</text>
        {/* Wi-Fi active LED */}
        <circle
          cx="158"
          cy="35"
          r="5"
          fill={isRunning && simState.wifiConnected ? '#38bdf8' : '#334155'}
        />
        {isRunning && simState.wifiConnected && (
          <circle cx="158" cy="35" r="10" fill="#38bdf8" opacity="0.25" className="animate-ping" />
        )}
        {/* Pin headers left & right */}
        {Array.from({ length: 10 }).map((_, idx) => (
          <g key={idx}>
            <rect x="6" y={28 + idx * 16} width="10" height="8" rx="1.5" fill="#fbbf24" />
            <rect x="169" y={28 + idx * 16} width="10" height="8" rx="1.5" fill="#fbbf24" />
          </g>
        ))}
        {/* USB-C / Micro-USB */}
        <rect x="70" y="182" width="45" height="24" rx="4" fill="#94a3b8" stroke="#64748b" />
        <text x="92" y="140" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f8fafc">ESP32 DevKit V1</text>
      </g>
    );
  }

  // Arduino Uno R3 PCB
  return (
    <g>
      <rect x="0" y="0" width="185" height="205" rx="10" fill="#0e7490" stroke="#155e75" strokeWidth="2" />
      {/* USB Type-B & Barrel Jack */}
      <rect x="-12" y="22" width="42" height="36" rx="3" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
      <rect x="-8" y="142" width="38" height="30" rx="3" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
      {/* ATmega328P DIP IC */}
      <rect x="58" y="108" width="95" height="32" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
      <text x="105" y="127" textAnchor="middle" fontSize="8" fill="#cbd5e1" fontFamily="monospace">ATMEGA328P</text>
      {/* Power ON LED */}
      <circle cx="152" cy="48" r="4.5" fill={isRunning ? '#22c55e' : '#14532d'} />
      <text x="140" y="51" textAnchor="end" fontSize="7" fill="#ecfeff">ON</text>
      {/* Built-in L LED (D13) */}
      <circle cx="116" cy="48" r="4.5" fill={simState.leds?.red || simState.leds?.['led-red'] ? '#f97316' : '#431407'} />
      <text x="108" y="51" textAnchor="end" fontSize="7" fill="#ecfeff">L</text>
      {/* Top Digital Pin Header */}
      <rect x="52" y="6" width="122" height="14" rx="2" fill="#0f172a" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={56 + i * 10} y="10" width="5" height="6" fill="#fbbf24" />
      ))}
      {/* Bottom Power & Analog Pin Header */}
      <rect x="52" y="185" width="122" height="14" rx="2" fill="#0f172a" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={56 + i * 10} y="189" width="5" height="6" fill="#fbbf24" />
      ))}
      <text x="95" y="82" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#ffffff">ARDUINO UNO</text>
      <text x="95" y="96" textAnchor="middle" fontSize="8" fill="#cffafe">R3 • 5V / 16MHz</text>
    </g>
  );
}

function renderComponentVisual(comp, simState, onToggleButton) {
  switch (comp.type) {
    case 'board':
      return renderBoardSvg(comp, simState, simState.running);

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
          <text x="35" y="34" textAnchor="middle" fontSize="9" fill="#94a3b8">220Ω</text>
        </g>
      );

    case 'led': {
      const activeKey = comp.id;
      const colorMap = {
        red: { on: '#ef4444', off: '#7f1d1d', glow: 'rgba(239,68,68,0.65)' },
        amber: { on: '#f59e0b', off: '#78350f', glow: 'rgba(245,158,11,0.65)' },
        green: { on: '#22c55e', off: '#14532d', glow: 'rgba(34,197,94,0.65)' },
      };
      const palette = colorMap[comp.color || 'red'] || colorMap.red;
      const intensity = simState.leds?.[activeKey] ?? 0; // 0..1
      const isLit = intensity > 0.05;

      return (
        <g>
          {isLit && (
            <circle
              cx="22"
              cy="22"
              r={20 + intensity * 12}
              fill={palette.glow}
              opacity={0.3 + intensity * 0.5}
            />
          )}
          <path
            d="M10 34 L10 18 A12 12 0 0 1 34 18 L34 34 Z"
            fill={isLit ? palette.on : palette.off}
            stroke="#e2e8f0"
            strokeWidth="1.5"
            opacity={isLit ? 0.5 + intensity * 0.5 : 0.85}
          />
          <rect x="7" y="34" width="30" height="6" rx="2" fill={isLit ? palette.on : palette.off} />
          <line x1="16" y1="40" x2="16" y2="56" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="28" y1="40" x2="28" y2="56" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="22" y="68" textAnchor="middle" fontSize="9" fill="#cbd5e1">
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
          <text x="28" y="60" textAnchor="middle" fontSize="9" fill="#cbd5e1">
            {pressed ? 'Ditekan!' : 'Klik Tombol'}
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
          {/* Sound wave indicator */}
          {simState.running && (
            <g opacity={detected ? 0.95 : 0.45}>
              <path d="M54 -8 Q64 -16 74 -8" stroke={detected ? '#22c55e' : '#38bdf8'} strokeWidth="2" fill="none" />
              <path d="M46 -15 Q64 -26 82 -15" stroke={detected ? '#22c55e' : '#38bdf8'} strokeWidth="1.5" fill="none" />
            </g>
          )}
          <text x="64" y="72" textAnchor="middle" fontSize="10" fontWeight="bold" fill={detected ? '#4ade80' : '#94a3b8'}>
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
          {/* Rotating Servo Horn / Gate Arm */}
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

    case 'buzzer': {
      const active = !!simState.buzzerOn;
      return (
        <g>
          <circle cx="24" cy="24" r="22" fill="#0f172a" stroke={active ? '#f43f5e' : '#475569'} strokeWidth="2" />
          <circle cx="24" cy="24" r="6" fill="#64748b" />
          {active && (
            <circle cx="24" cy="24" r="28" fill="none" stroke="#fb7185" strokeWidth="2" className="animate-ping" />
          )}
          <text x="24" y="60" textAnchor="middle" fontSize="9" fill={active ? '#fda4af' : '#94a3b8'}>
            {active ? 'BEEP!' : 'Buzzer'}
          </text>
        </g>
      );
    }

    case 'dht22': {
      const temp = simState.temperature ?? 27.0;
      const hum = simState.humidity ?? 60;
      return (
        <g>
          <rect x="0" y="0" width="66" height="78" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="8" y="10" width="50" height="44" rx="3" fill="#e2e8f0" />
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 4 }).map((__, c) => (
              <rect key={`${r}-${c}`} x={13 + c * 11} y={15 + r * 9} width="7" height="5" rx="1" fill="#64748b" />
            ))
          )}
          <text x="33" y="68" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#0f172a">DHT22</text>
          <text x="33" y="92" textAnchor="middle" fontSize="9" fill="#38bdf8">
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
          <rect x="0" y="0" width="186" height="74" rx="6" fill="#14532d" stroke="#22c55e" strokeWidth="2" />
          <rect x="10" y="10" width="166" height="54" rx="3" fill="#65a30d" />
          <text x="16" y="31" fontSize="11.5" fontFamily="monospace" fontWeight="bold" fill="#052e16">
            {line1}
          </text>
          <text x="16" y="51" fontSize="11.5" fontFamily="monospace" fontWeight="bold" fill="#052e16">
            {line2}
          </text>
          <text x="93" y="88" textAnchor="middle" fontSize="9" fill="#94a3b8">LCD 16×2 I2C (0x27)</text>
        </g>
      );
    }

    case 'relay': {
      const on = !!simState.relayOn;
      return (
        <g>
          <rect x="0" y="0" width="92" height="56" rx="6" fill="#1e293b" stroke={on ? '#22c55e' : '#475569'} strokeWidth="2" />
          <rect x="10" y="10" width="38" height="36" rx="3" fill="#2563eb" />
          <circle cx="68" cy="18" r="5" fill={on ? '#22c55e' : '#334155'} />
          <text x="68" y="35" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill={on ? '#86efac' : '#94a3b8'}>
            {on ? 'ON' : 'OFF'}
          </text>
          {/* Mini Cooling Fan indicator next to Relay */}
          <g transform="translate(115, 28)">
            <circle cx="0" cy="0" r="20" fill="#0f172a" stroke={on ? '#38bdf8' : '#475569'} strokeWidth="1.5" />
            <g className={on ? 'animate-spin' : ''} style={{ transformOrigin: '0px 0px', animationDuration: '0.8s' }}>
              <path d="M-3 -14 Q4 -10 2 0 Q-4 -6 -3 -14 Z" fill={on ? '#38bdf8' : '#64748b'} />
              <path d="M14 -3 Q10 4 0 2 Q6 -4 14 -3 Z" fill={on ? '#38bdf8' : '#64748b'} />
              <path d="M3 14 Q-4 10 -2 0 Q4 6 3 14 Z" fill={on ? '#38bdf8' : '#64748b'} />
              <path d="M-14 3 Q-10 -4 0 -2 Q-6 4 -14 3 Z" fill={on ? '#38bdf8' : '#64748b'} />
            </g>
            <circle cx="0" cy="0" r="3" fill="#e2e8f0" />
          </g>
          <text x="58" y="70" textAnchor="middle" fontSize="9" fill="#cbd5e1">
            Relay: {on ? 'AKTIF' : 'MATI'}
          </text>
        </g>
      );
    }

    case 'ldr': {
      const lux = simState.luxLevel ?? 450;
      const isDark = lux < 400;
      return (
        <g>
          <circle
            cx="28"
            cy="28"
            r="24"
            fill={isDark ? '#1e293b' : '#fef08a'}
            stroke="#f59e0b"
            strokeWidth="2"
          />
          <path
            d="M12 24 L20 18 L28 28 L36 18 L44 26"
            stroke="#dc2626"
            strokeWidth="2.5"
            fill="none"
          />
          <text x="28" y="66" textAnchor="middle" fontSize="9.5" fill="#fbbf24">
            LDR: {lux} lux
          </text>
        </g>
      );
    }

    default:
      return (
        <rect x="0" y="0" width="80" height="44" rx="6" fill="#334155" stroke="#64748b" />
      );
  }
}

export default function IotSimulatorCanvas({
  template,
  simState,
  selectedComponentId,
  onSelectComponent,
  onComponentContextMenu,
  onToggleButton,
}) {
  return (
    <div className="relative w-full h-full min-h-[340px] rounded-2xl bg-[#0d1117] border border-slate-700/70 overflow-hidden select-none">
      {/* Blueprint Grid Background */}
      <svg className="w-full h-full min-h-[340px]" viewBox="0 0 600 350" preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id="iot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="600" height="350" fill="url(#iot-grid)" />

        {/* Jumper Wires */}
        {(template.wires || []).map((wire, idx) => {
          const midX = (wire.from.x + wire.to.x) / 2;
          const d = `M ${wire.from.x} ${wire.from.y} C ${midX} ${wire.from.y}, ${midX} ${wire.to.y}, ${wire.to.x} ${wire.to.y}`;
          return (
            <g key={idx}>
              <path d={d} stroke={wire.color} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.85" />
              <circle cx={wire.from.x} cy={wire.from.y} r="3.5" fill={wire.color} />
              <circle cx={wire.to.x} cy={wire.to.y} r="3.5" fill={wire.color} />
            </g>
          );
        })}

        {/* Interactive Components */}
        {template.components.map((comp) => {
          const isSelected = selectedComponentId === comp.id;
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
              className="cursor-context-menu group"
            >
              {isSelected && (
                <rect
                  x="-8"
                  y="-8"
                  width={comp.type === 'board' ? 201 : comp.type === 'lcd1602' ? 202 : 110}
                  height={comp.type === 'board' ? 221 : 95}
                  rx="10"
                  fill="rgba(245, 158, 11, 0.08)"
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
              )}
              {renderComponentVisual(comp, simState, onToggleButton)}
            </g>
          );
        })}
      </svg>

      {/* Hint badge */}
      <div className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-full bg-slate-900/85 border border-white/10 text-[10px] text-slate-300 backdrop-blur-xs pointer-events-none">
        Tip: <span className="text-amber-400 font-semibold">Klik kanan</span> komponen apa pun untuk bertanya ke AI
      </div>
    </div>
  );
}
