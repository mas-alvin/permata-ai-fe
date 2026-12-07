import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Cpu,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  PanelLeft,
  Terminal,
  Layers,
  Code2,
  BookOpen,
  Wifi,
  Sliders,
  FileJson,
  Plus,
  X,
  Volume2,
  Wrench,
  Trash2,
} from 'lucide-react';
import {
  IOT_TEMPLATES,
  DIY_COMPONENT_CATALOG,
  UNO_PIN_ANCHORS,
  ESP32_PIN_ANCHORS,
} from '../data/iotTemplates';
import IotSimulatorCanvas from '../components/Iot/IotSimulatorCanvas';
import IotCodePanel from '../components/Iot/IotCodePanel';
import IotContextMenu from '../components/Iot/IotContextMenu';
import IotAiTutorPanel from '../components/Iot/IotAiTutorPanel';

const WIRE_COLORS = [
  { name: 'Merah (5V / VCC)', hex: '#ef4444' },
  { name: 'Hitam (GND)', hex: '#111827' },
  { name: 'Hijau (Data)', hex: '#22c55e' },
  { name: 'Biru (I2C/RX)', hex: '#3b82f6' },
  { name: 'Kuning (Analog)', hex: '#eab308' },
  { name: 'Oranye (PWM)', hex: '#f97316' },
  { name: 'Ungu (Audio/IO)', hex: '#a855f7' },
];

const DEFAULT_DIY_BOARD = {
  id: 'board-uno',
  type: 'board',
  name: 'Arduino Uno R3',
  partNumber: 'ATmega328P (5V / 16MHz)',
  role: 'Mainboard Mikrokontroler Utama',
  x: 50,
  y: 150,
  pins: [
    { pin: 'D0–D13', target: 'Pin Digital I/O & PWM (~3,5,6,9,10,11)' },
    { pin: 'A0–A5', target: 'Pin Analog Input & I2C (A4/A5)' },
    { pin: '5V / 3.3V / GND', target: 'Catu Daya Modul Eksternal' },
  ],
  specs: 'ATmega328P, 14 Digital I/O, 6 Analog Input, 5V Logic.',
  functionSummary: 'Mainboard utama untuk proyek rakitan sendiri (DIY Sandbox).',
};

const DEFAULT_DIY_CODE = `// Proyek Rakit Sendiri (DIY Sandbox)
// Tips: Tambah komponen di atas, sambung kabel dengan tombol "Pasang Kabel",
// lalu tulis kode di bawah ini — atau klik "Bantu Kode AI"!

const int PIN_LED = 13;

void setup() {
  Serial.begin(9600);
  pinMode(PIN_LED, OUTPUT);
}

void loop() {
  digitalWrite(PIN_LED, HIGH);
  delay(500);
  digitalWrite(PIN_LED, LOW);
  delay(500);
}`;

function buildInitialSimState(template) {
  const defaults = template.defaultInputs || {};
  return {
    running: true,
    leds: {},
    buttonPressed: !!defaults.buttonPressed,
    encoderValue: defaults.encoderValue ?? 12,
    potentiometerValue: defaults.potentiometerValue ?? 512,
    autoBlink: defaults.autoBlink ?? true,
    distanceCm: defaults.distanceCm ?? 65,
    servoAngle: 0,
    buzzerOn: false,
    temperature: defaults.temperature ?? 27.5,
    humidity: defaults.humidity ?? 62,
    relayOn: defaults.cloudRelay ?? false,
    luxLevel: defaults.luxLevel ?? 450,
    wifiConnected: true,
    lcdLine1: 'T:27.5C H:62%   ',
    lcdLine2: 'Kipas: OFF[AMAN]',
    trafficPhase: 'GREEN',
    trafficCountdown: 5,
    pedestrianRequested: false,
    mqttHistory: [],
    lastMqttJson: '',
  };
}

/**
 * Menafsirkan kode Arduino sederhana + wiring DIY user agar simulasi rakitan ikut hidup saat Run!
 */
function evaluateDiySketch(diyComponents, diyWires, code, blinkPhase, buttonPressed) {
  const constMap = {};
  const defineRegex = /#define\s+([A-Za-z_]\w*)\s+(\d+)/g;
  let m;
  while ((m = defineRegex.exec(code)) !== null) {
    constMap[m[1]] = m[2];
  }
  const constRegex = /(?:const\s+)?int\s+([A-Za-z_]\w*)\s*=\s*(\d+)/g;
  while ((m = constRegex.exec(code)) !== null) {
    constMap[m[1]] = m[2];
  }

  const resolvePin = (raw) => {
    const cleaned = raw.trim();
    const num = constMap[cleaned] || cleaned;
    return /^\d+$/.test(num) ? `D${num}` : num.toUpperCase();
  };

  // Detect active digitalWrite HIGH/LOW pins
  const highPins = new Set();
  const lowPins = new Set();
  const dwRegex = /digitalWrite\s*\(\s*([^,]+)\s*,\s*([^)]+)\s*\)/g;
  while ((m = dwRegex.exec(code)) !== null) {
    const pinId = resolvePin(m[1]);
    const val = m[2].trim().toUpperCase();
    if (val === 'HIGH' || val === '1' || val === 'TRUE') highPins.add(pinId);
    if (val === 'LOW' || val === '0' || val === 'FALSE') lowPins.add(pinId);
  }

  // Also detect analogWrite
  const awRegex = /analogWrite\s*\(\s*([^,]+)\s*,\s*(\d+)\s*\)/g;
  while ((m = awRegex.exec(code)) !== null) {
    const pinId = resolvePin(m[1]);
    if (Number(m[2]) > 20) highPins.add(pinId);
  }

  const activeBoardPins = new Set();
  highPins.forEach((p) => {
    if (lowPins.has(p)) {
      if (blinkPhase) activeBoardPins.add(p);
    } else {
      activeBoardPins.add(p);
    }
  });

  if (buttonPressed) {
    activeBoardPins.add('D2');
  }

  // Propagate connectivity through DIY wires (1 hop & through resistor/transistor)
  const pinToComps = {};
  const adj = {};
  for (const w of diyWires) {
    if (!w.fromCompId || !w.toCompId) continue;
    if (w.fromCompId.startsWith('board-')) {
      pinToComps[w.fromPinId] = pinToComps[w.fromPinId] || [];
      pinToComps[w.fromPinId].push(w.toCompId);
    } else if (w.toCompId.startsWith('board-')) {
      pinToComps[w.toPinId] = pinToComps[w.toPinId] || [];
      pinToComps[w.toPinId].push(w.fromCompId);
    }
    adj[w.fromCompId] = adj[w.fromCompId] || [];
    adj[w.fromCompId].push(w.toCompId);
    adj[w.toCompId] = adj[w.toCompId] || [];
    adj[w.toCompId].push(w.fromCompId);
  }

  const energizedComps = new Set();
  const queue = [];
  activeBoardPins.forEach((p) => {
    (pinToComps[p] || []).forEach((cid) => {
      if (!energizedComps.has(cid)) {
        energizedComps.add(cid);
        queue.push(cid);
      }
    });
  });

  while (queue.length > 0) {
    const cur = queue.shift();
    (adj[cur] || []).forEach((nxt) => {
      if (!nxt.startsWith('board-') && !energizedComps.has(nxt)) {
        energizedComps.add(nxt);
        queue.push(nxt);
      }
    });
  }

  const leds = {};
  let buzzerOn = /tone\s*\(/.test(code);
  let relayOn = false;
  diyComponents.forEach((c) => {
    if (c.type === 'led' || c.type === 'transistor') {
      leds[c.id] = energizedComps.has(c.id) ? 1 : 0;
    }
    if (c.type === 'relay' && energizedComps.has(c.id)) {
      relayOn = true;
    }
    if (c.type === 'buzzer' && !energizedComps.has(c.id) && !/tone\s*\(/.test(code)) {
      buzzerOn = false;
    }
  });

  // Detect servo.write(angle)
  let servoAngle = 0;
  const servoMatch = code.match(/\.write\s*\(\s*(\d+)\s*\)/);
  if (servoMatch) servoAngle = Math.max(0, Math.min(180, Number(servoMatch[1])));

  return { leds, buzzerOn, relayOn, servoAngle };
}

export default function IotLearningPage() {
  const outletContext = useOutletContext();
  const onToggleSidebar = outletContext?.onToggleSidebar;

  const [diyMode, setDiyMode] = useState(false);
  const [activeTemplateId, setActiveTemplateId] = useState(IOT_TEMPLATES[0].id);

  // DIY Sandbox states
  const [diyComponents, setDiyComponents] = useState([DEFAULT_DIY_BOARD]);
  const [diyWires, setDiyWires] = useState([]);
  const [diyCode, setDiyCode] = useState(DEFAULT_DIY_CODE);
  const [wireColor, setWireColor] = useState(WIRE_COLORS[0].hex);
  const [wiringMode, setWiringMode] = useState(false);
  const [pendingPin, setPendingPin] = useState(null);
  const [selectedWireIndex, setSelectedWireIndex] = useState(null);

  const activePreset = useMemo(
    () => IOT_TEMPLATES.find((t) => t.id === activeTemplateId) || IOT_TEMPLATES[0],
    [activeTemplateId]
  );

  const resolvePinCoords = (compId, pinId) => {
    const comp = diyComponents.find((c) => c.id === compId);
    if (!comp) return null;
    if (comp.type === 'board') {
      const anchors = comp.name.toLowerCase().includes('esp32')
        ? ESP32_PIN_ANCHORS
        : UNO_PIN_ANCHORS;
      const anchor = anchors.find((a) => a.id === pinId);
      return anchor ? { x: comp.x + anchor.dx, y: comp.y + anchor.dy } : null;
    }
    const anchor = (comp.pinAnchors || []).find((a) => a.id === pinId);
    return anchor ? { x: comp.x + anchor.dx, y: comp.y + anchor.dy } : null;
  };

  // Effective template passed down to canvas & tutor AI
  const template = useMemo(() => {
    if (!diyMode) return activePreset;
    const syncedWires = diyWires.map((w) => {
      const p1 = resolvePinCoords(w.fromCompId, w.fromPinId);
      const p2 = resolvePinCoords(w.toCompId, w.toPinId);
      if (!p1 || !p2) return w;
      const midX = Math.round((p1.x + p2.x) / 2);
      return {
        ...w,
        points: `${p1.x},${p1.y} ${midX},${p1.y} ${midX},${p2.y} ${p2.x},${p2.y}`,
      };
    });
    return {
      id: 'diy-sandbox',
      isDiy: true,
      title: 'Rakit Sendiri (DIY Workbench)',
      subtitle: 'Tambahkan komponen, hubungkan pin dengan kabel, lalu tulis kode Anda',
      level: 'Latihan Bebas',
      board: 'uno',
      boardName: 'Arduino Uno R3 (ATmega328P)',
      protocol: 'Custom DIY Wiring',
      estimatedTime: 'Bebas',
      description:
        'Area latihan bebas untuk merakit rangkaian Arduino sendiri, mencoba koneksi kabel antar pin, menulis kode C++, dan bertanya langsung ke Permata AI jika bingung.',
      learningObjectives: [
        'Melatih pemahaman penempatan komponen dan koneksi pin I/O',
        'Menulis & menguji logika kode Arduino C++ secara mandiri',
      ],
      defaultInputs: { buttonPressed: false },
      components: diyComponents,
      wires: syncedWires,
      diagramJson: JSON.stringify(
        {
          version: 1,
          editor: 'permata-diy',
          parts: diyComponents.map((c) => ({ id: c.id, name: c.name, type: c.type, x: c.x, y: c.y })),
          connections: syncedWires.map((w) => [w.fromLabel, w.toLabel, w.color]),
        },
        null,
        2
      ),
      code: diyCode,
    };
  }, [diyMode, activePreset, diyComponents, diyWires, diyCode]);

  const [code, setCode] = useState(activePreset.code);
  const [simState, setSimState] = useState(() => buildInitialSimState(activePreset));
  const [serialLogs, setSerialLogs] = useState([
    `[Boot] ${activePreset.boardName} siap — ${activePreset.title}`,
  ]);
  const [activeTab, setActiveTab] = useState('code'); // 'code' | 'diagram' | 'components' | 'guide'
  const [selectedComponent, setSelectedComponent] = useState(activePreset.components[0]);
  const [contextMenu, setContextMenu] = useState(null);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorContext, setTutorContext] = useState(null);
  const [pendingPrompt, setPendingPrompt] = useState(null);
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);

  const simRef = useRef(simState);
  simRef.current = simState;

  const diyStateRef = useRef({ diyComponents, diyWires, diyCode });
  diyStateRef.current = { diyComponents, diyWires, diyCode };

  const buzzerPulseRef = useRef(null);

  const appendLog = (line) => {
    const time = new Date().toLocaleTimeString('id-ID', { hour12: false });
    setSerialLogs((prev) => [...prev.slice(-39), `[${time}] ${line}`]);
  };

  const triggerBuzzerPulse = (ms = 180) => {
    if (buzzerPulseRef.current) clearTimeout(buzzerPulseRef.current);
    setSimState((p) => ({ ...p, buzzerOn: true }));
    buzzerPulseRef.current = setTimeout(() => {
      setSimState((p) => ({ ...p, buzzerOn: false }));
    }, ms);
  };

  const handleSelectTemplate = (tpl) => {
    setDiyMode(false);
    setWiringMode(false);
    setPendingPin(null);
    setSelectedWireIndex(null);
    setActiveTemplateId(tpl.id);
    setCode(tpl.code);
    setSimState(buildInitialSimState(tpl));
    setSelectedComponent(tpl.components[0]);
    setSerialLogs([`[Boot] ${tpl.boardName} dimuat — ${tpl.title}`]);
    setContextMenu(null);
    setTemplatesModalOpen(false);
  };

  const handleEnterDiyMode = () => {
    setDiyMode(true);
    setTemplatesModalOpen(false);
    setSelectedComponent(diyComponents[0]);
    setSerialLogs(['[DIY] Mode Rakit Sendiri aktif. Tambah komponen, pasang kabel, lalu tulis kode!']);
    setSimState(buildInitialSimState(template));
  };

  const handleAddDiyComponent = (catalogItem) => {
    const idx = diyComponents.length;
    const newComp = {
      ...catalogItem,
      id: `${catalogItem.type}-${Date.now().toString(36)}`,
      x: 345 + ((idx - 1) % 3) * 95,
      y: 45 + Math.floor((idx - 1) / 3) * 95,
      pins: (catalogItem.pinAnchors || []).map((p) => ({
        pin: p.label,
        target: 'Hubungkan ke Arduino',
      })),
    };
    setDiyComponents((prev) => [...prev, newComp]);
    setSelectedComponent(newComp);
    appendLog(`Ditambahkan: ${newComp.name}`);
  };

  const handleMoveDiyComponent = (compId, x, y) => {
    setDiyComponents((prev) =>
      prev.map((c) => (c.id === compId ? { ...c, x, y } : c))
    );
  };

  const handlePinClick = (pin) => {
    if (!wiringMode) setWiringMode(true);
    if (!pendingPin) {
      setPendingPin(pin);
      appendLog(`Pin dipilih: ${pin.label} — klik pin tujuan`);
      return;
    }
    if (pendingPin.compId === pin.compId && pendingPin.pinId === pin.pinId) {
      setPendingPin(null);
      return;
    }

    const midX = Math.round((pendingPin.x + pin.x) / 2);
    const points = `${pendingPin.x},${pendingPin.y} ${midX},${pendingPin.y} ${midX},${pin.y} ${pin.x},${pin.y}`;
    const newWire = {
      points,
      color: wireColor,
      label: `${pendingPin.label} → ${pin.label}`,
      fromCompId: pendingPin.compId,
      fromPinId: pendingPin.pinId,
      fromLabel: pendingPin.label,
      toCompId: pin.compId,
      toPinId: pin.pinId,
      toLabel: pin.label,
    };

    setDiyWires((prev) => [...prev, newWire]);
    setPendingPin(null);
    appendLog(`Kabel terpasang: ${newWire.label}`);
  };

  const handleDeleteDiyWire = (wireIdx) => {
    setDiyWires((prev) => prev.filter((_, i) => i !== wireIdx));
    setSelectedWireIndex(null);
  };

  const handleDeleteDiyComponent = (compId) => {
    if (compId.startsWith('board-')) return;
    setDiyComponents((prev) => prev.filter((c) => c.id !== compId));
    setDiyWires((prev) => prev.filter((w) => w.fromCompId !== compId && w.toCompId !== compId));
    setSelectedComponent(diyComponents[0]);
  };

  const handleResetSim = () => {
    setSimState(buildInitialSimState(template));
    setSerialLogs([`[Reset] ${template.boardName} di-reset ulang.`]);
  };

  // Recompute wire endpoints automatically if DIY components move
  useEffect(() => {
    if (!diyMode || diyWires.length === 0) return;
    // Let wires keep synced visually on drag? Only needed if endpoints move; skipped heavy loop unless dragged
  }, [diyMode]);

  // Simulation loop
  useEffect(() => {
    if (!simState.running) return undefined;

    const tickMs = diyMode
      ? 550
      : template.id === 'led-button-control'
      ? 700
      : template.id === 'traffic-light'
      ? 1000
      : template.id === 'esp32-mqtt-smarthome'
      ? 1500
      : 450;

    let blinkFlag = false;
    let prevGateOpen = false;
    let buzzerTimer = null;

    const timer = setInterval(() => {
      const s = simRef.current;

      if (diyMode) {
        blinkFlag = !blinkFlag;
        const { diyComponents: comps, diyWires: wires, diyCode: dCode } = diyStateRef.current;
        const evaluated = evaluateDiySketch(comps, wires, dCode, blinkFlag, s.buttonPressed);
        setSimState((prev) => ({
          ...prev,
          leds: evaluated.leds,
          buzzerOn: evaluated.buzzerOn,
          relayOn: evaluated.relayOn,
          servoAngle: evaluated.servoAngle,
        }));
        return;
      }

      if (template.id === 'potentiometer-analog') {
        appendLog(`Nilai analog: ${Math.round(s.potentiometerValue ?? 512)}`);
      } else if (template.id === 'led-button-control') {
        if (s.autoBlink) {
          blinkFlag = !blinkFlag;
          setSimState((prev) => ({
            ...prev,
            leds: { 'led-red': blinkFlag ? 1 : 0 },
          }));
        }
      } else if (template.id === 'traffic-light') {
        setSimState((prev) => {
          let phase = prev.trafficPhase;
          let count = prev.trafficCountdown - 1;
          let pedReq = prev.pedestrianRequested;

          if (phase === 'GREEN' && pedReq && count > 1) {
            count = 1;
            pedReq = false;
          }

          if (count <= 0) {
            if (phase === 'GREEN') {
              phase = 'YELLOW';
              count = 2;
              appendLog('FASE KUNING (Transisi 2 detik)');
            } else if (phase === 'YELLOW') {
              phase = 'RED';
              count = 5;
              appendLog('FASE MERAH (Pejalan kaki menyeberang 5 detik)');
            } else {
              phase = 'GREEN';
              count = 5;
              appendLog('FASE HIJAU (Kendaraan jalan)');
            }
          }

          return {
            ...prev,
            trafficPhase: phase,
            trafficCountdown: count,
            pedestrianRequested: pedReq,
            leds: {
              'led-red': phase === 'RED' ? 1 : 0,
              'led-yellow': phase === 'YELLOW' ? 1 : 0,
              'led-green': phase === 'GREEN' ? 1 : 0,
            },
          };
        });
      } else if (template.id === 'ultrasonic-servo-gate') {
        const isOpen = s.distanceCm > 0 && s.distanceCm < 30;
        const justOpened = isOpen && !prevGateOpen;
        prevGateOpen = isOpen;

        if (justOpened) {
          appendLog(`Jarak: ${s.distanceCm.toFixed(1)} cm -> PALANG TERBUKA (90°)`);
          if (buzzerTimer) clearTimeout(buzzerTimer);
          buzzerTimer = setTimeout(() => {
            setSimState((p) => ({ ...p, buzzerOn: false }));
          }, 500);
        }

        setSimState((prev) => ({
          ...prev,
          servoAngle: isOpen ? 90 : 0,
          buzzerOn: justOpened ? true : prev.buzzerOn,
        }));
      } else if (template.id === 'smart-climate-lcd') {
        const fanOn = s.temperature >= 30.0;
        const line1 = `T:${s.temperature.toFixed(1)}C H:${Math.round(s.humidity)}%`.padEnd(16, ' ');
        const line2 = fanOn ? 'Kipas: ON [AUTO]' : 'Kipas: OFF[AMAN]';
        setSimState((prev) => ({
          ...prev,
          relayOn: fanOn,
          lcdLine1: line1,
          lcdLine2: line2,
        }));
      } else if (template.id === 'ldr-smart-streetlight') {
        const adc = Math.round((s.luxLevel / 1000) * 1023);
        const clamped = Math.max(100, Math.min(700, adc));
        const brightness = (700 - clamped) / 600;
        setSimState((prev) => ({
          ...prev,
          leds: { 'street-led': brightness },
        }));
      } else if (template.id === 'esp32-mqtt-smarthome') {
        const payloadObj = {
          device: 'esp32-permata-01',
          temp: Number(s.temperature.toFixed(1)),
          hum: Math.round(s.humidity),
          relay: s.relayOn ? 'ON' : 'OFF',
        };
        const jsonStr = JSON.stringify(payloadObj);
        appendLog(`MQTT PUB sensors/home/telemetry ${jsonStr}`);
        setSimState((prev) => ({
          ...prev,
          lastMqttJson: jsonStr,
          mqttHistory: [...prev.mqttHistory.slice(-19), payloadObj.temp],
        }));
      }
    }, tickMs);

    return () => {
      clearInterval(timer);
      if (buzzerTimer) clearTimeout(buzzerTimer);
    };
  }, [diyMode, template.id, simState.running]);

  useEffect(() => {
    return () => {
      if (buzzerPulseRef.current) clearTimeout(buzzerPulseRef.current);
    };
  }, []);

  const handleToggleButton = () => {
    if (diyMode) {
      setSimState((prev) => {
        const next = !prev.buttonPressed;
        appendLog(`Push Button DIY -> ${next ? 'DITEKAN (LOW)' : 'DILEPAS'}`);
        return { ...prev, buttonPressed: next };
      });
      return;
    }

    if (template.id === 'wokwi-arcade-dino') {
      setSimState((prev) => {
        const nextVal = Math.min(9999, (prev.encoderValue ?? 0) + 1);
        appendLog(`TOMBOL AKSI KY-040 SW DITEKAN! Skor -> ${nextVal}`);
        return {
          ...prev,
          buttonPressed: true,
          encoderValue: nextVal,
        };
      });
      triggerBuzzerPulse(220);
      setTimeout(() => setSimState((p) => ({ ...p, buttonPressed: false })), 450);
    } else if (template.id === 'led-button-control') {
      setSimState((prev) => {
        const nextPressed = !prev.buttonPressed;
        const nextLed = nextPressed ? 1 : 0;
        appendLog(`Push Button -> LED ${nextLed ? 'ON' : 'OFF'}`);
        return {
          ...prev,
          autoBlink: false,
          buttonPressed: nextPressed,
          leds: { 'led-red': nextLed },
        };
      });
    } else if (template.id === 'transistor-driver') {
      setSimState((prev) => {
        const nextPressed = !prev.buttonPressed;
        const nextState = nextPressed ? 1 : 0;
        appendLog(`Tombol D2 -> Transistor 2N2222 ${nextState ? 'ON (LED Menyala)' : 'OFF'}`);
        return {
          ...prev,
          buttonPressed: nextPressed,
          leds: { 'led-power': nextState, 'npn-2n2222': nextState },
        };
      });
    } else if (template.id === 'traffic-light') {
      setSimState((prev) => ({ ...prev, pedestrianRequested: true, buttonPressed: true }));
      appendLog('Tombol Penyeberangan Ditekan!');
      setTimeout(() => setSimState((p) => ({ ...p, buttonPressed: false })), 400);
    }
  };

  const handleRotateEncoder = (delta) => {
    setSimState((prev) => {
      const next = Math.max(0, Math.min(9999, (prev.encoderValue ?? 0) + delta));
      appendLog(`KY-040 Putar (${delta > 0 ? 'CW +1' : 'CCW -1'}) -> TM1637 Skor: ${next}`);
      return {
        ...prev,
        encoderValue: next,
      };
    });
    triggerBuzzerPulse(130);
  };

  const handleChangePotentiometer = (nextVal) => {
    const clamped = Math.max(0, Math.min(1023, Math.round(nextVal)));
    setSimState((prev) => ({ ...prev, potentiometerValue: clamped }));
  };

  const openComponentMenu = (e, comp) => {
    setContextMenu({
      kind: 'component',
      x: e.clientX,
      y: e.clientY,
      component: comp,
      templateTitle: template.title,
      boardName: template.boardName,
    });
  };

  const openCodeMenu = (e, { snippet, lineRange }) => {
    setContextMenu({
      kind: 'code',
      x: e.clientX,
      y: e.clientY,
      snippet,
      lineRange,
      templateTitle: template.title,
      boardName: template.boardName,
    });
  };

  const handleAskAiFromMenu = (payload) => {
    setTutorOpen(true);
    setTutorContext(payload);
    setPendingPrompt(payload);
  };

  const handleAskAiForDiyCode = () => {
    setTutorOpen(true);
    const promptPayload = {
      kind: 'code',
      snippet: diyMode ? diyCode : code,
      lineRange: 'Full Sketch',
      prompt: diyMode
        ? `Tolong buatkan atau perbaiki kode Arduino C++ yang lengkap dan mudah dipahami untuk rangkaian rakitan saya saat ini (komponen & kabel yang terpasang sudah ada di konteks). Jelaskan juga fungsi tiap pinnya.`
        : `Jelaskan alur kode proyek "${template.title}" ini secara lengkap dan berikan 1 ide modifikasi latihan untuk pemula.`,
      custom: false,
    };
    setTutorContext(promptPayload);
    setPendingPrompt(promptPayload);
  };

  const diagramLines = useMemo(
    () => (template.diagramJson || '{}').split('\n'),
    [template.diagramJson]
  );

  const displayedCode = diyMode ? diyCode : code;
  const handleCodeChange = diyMode ? setDiyCode : setCode;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#1e1e22] text-slate-100">
      {/* Compact Header (Sharp / Web-standard corners) */}
      <header className="h-11 px-3 sm:px-4 border-b border-[#32343d] bg-[#16171c] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="sm:hidden w-7 h-7 rounded bg-[#272830] flex items-center justify-center text-slate-200 cursor-pointer"
            title="Buka Sidebar"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <div className="w-7 h-7 rounded bg-[#00878F]/25 border border-[#00979C]/50 text-[#5eead4] flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4" />
          </div>

          <div className="min-w-0 flex items-center gap-2">
            <h1 className="text-xs sm:text-sm font-bold text-white truncate">
              Permata IoT Studio
            </h1>
            <span className="hidden md:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded bg-[#00878F]/20 text-[#5eead4] border border-[#00878F]/40">
              {template.boardName}
            </span>
          </div>
        </div>

        {/* Mode Switcher + Header Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center border border-[#343642] rounded overflow-hidden bg-[#1e1f26]">
            <button
              type="button"
              onClick={() => setDiyMode(false)}
              className={`px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                !diyMode ? 'bg-[#00878F] text-white' : 'text-slate-300 hover:bg-[#2a2c36]'
              }`}
            >
              Template
            </button>
            <button
              type="button"
              onClick={handleEnterDiyMode}
              className={`px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                diyMode ? 'bg-amber-600 text-white' : 'text-slate-300 hover:bg-[#2a2c36]'
              }`}
            >
              <Wrench className="w-3 h-3" />
              <span>Rakit Sendiri</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTemplatesModalOpen(true)}
            className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Proyek ({IOT_TEMPLATES.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTutorOpen((v) => !v)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              tutorOpen
                ? 'bg-[#40000b] text-white border border-rose-400/30'
                : 'bg-white text-slate-900 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tutor AI</span>
          </button>
        </div>
      </header>

      {/* Main Split Workbench */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* LEFT PANE: IDE Editor & Component Documentation Tabs */}
        <div className="lg:w-[45%] flex flex-col min-h-[300px] lg:min-h-0 bg-[#1a1b20] border-b lg:border-b-0 lg:border-r border-[#32343d] overflow-hidden">
          {/* Standard Web IDE Tabs (rounded-t only) */}
          <div className="bg-[#23242b] border-b border-[#32343d] px-2 pt-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`px-3 py-1.5 rounded-t text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                activeTab === 'code'
                  ? 'bg-[#1a1b20] text-white border-t-2 border-t-[#00979C] border-x border-[#32343d]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5 text-sky-400" />
              <span>sketch.ino</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('diagram')}
              className={`px-3 py-1.5 rounded-t text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                activeTab === 'diagram'
                  ? 'bg-[#1a1b20] text-white border-t-2 border-t-[#00979C] border-x border-[#32343d]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileJson className="w-3.5 h-3.5 text-amber-400" />
              <span>diagram.json</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('components')}
              className={`px-3 py-1.5 rounded-t text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                activeTab === 'components'
                  ? 'bg-[#1a1b20] text-white border-t-2 border-t-[#00979C] border-x border-[#32343d]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>Komponen & Fungsi ({template.components.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`px-3 py-1.5 rounded-t text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                activeTab === 'guide'
                  ? 'bg-[#1a1b20] text-white border-t-2 border-t-[#00979C] border-x border-[#32343d]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-400" />
              <span>Materi</span>
            </button>
          </div>

          {/* Tab Body */}
          <div className="flex-1 min-h-0 overflow-hidden bg-[#1a1b20]">
            {activeTab === 'code' && (
              <div className="h-full p-2">
                <IotCodePanel
                  key={diyMode ? 'diy-code' : activePreset.id}
                  code={displayedCode}
                  onChangeCode={handleCodeChange}
                  onCodeContextMenu={openCodeMenu}
                  onAskAiCode={handleAskAiForDiyCode}
                  defaultEditing={diyMode}
                />
              </div>
            )}

            {activeTab === 'diagram' && (
              <div className="h-full overflow-auto p-3 font-mono text-[12px] leading-6 bg-[#14151a] custom-scrollbar">
                <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400 border-b border-[#2e303a] pb-2">
                  <span>Spesifikasi koneksi pin (`diagram.json`)</span>
                  <span className="text-amber-400">Klik kanan baris → tanya AI</span>
                </div>
                {diagramLines.map((line, idx) => (
                  <div
                    key={idx}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      openCodeMenu(e, {
                        snippet: line.trim() || template.diagramJson,
                        lineRange: `${idx + 1} (diagram.json)`,
                      });
                    }}
                    className="flex hover:bg-white/5 px-1.5 rounded cursor-context-menu"
                  >
                    <span className="w-8 shrink-0 text-right pr-3 text-slate-500 select-none">
                      {idx + 1}
                    </span>
                    <span className="text-[#9cdcfe] whitespace-pre-wrap break-all">{line}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'components' && (
              <div className="h-full overflow-y-auto p-3 space-y-2 custom-scrollbar">
                <div className="px-3 py-2 rounded bg-[#23242c] border border-[#343642] flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300">
                    Daftar komponen pada <strong className="text-white">{template.title}</strong>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 shrink-0">
                    Klik kanan → AI
                  </span>
                </div>

                {template.components.map((comp) => {
                  const isSel = selectedComponent?.id === comp.id;
                  return (
                    <div
                      key={comp.id}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setSelectedComponent(comp);
                        openComponentMenu(e, comp);
                      }}
                      onClick={() => setSelectedComponent(comp)}
                      className={`p-3 rounded border transition-all cursor-context-menu ${
                        isSel
                          ? 'bg-[#262a35] border-[#38bdf8]'
                          : 'bg-[#212229] border-[#32343e] hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div>
                          <h4 className="text-xs font-bold text-white">{comp.name}</h4>
                          <p className="text-[11px] text-[#5eead4] font-medium">
                            {comp.partNumber} • {comp.role}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedComponent(comp);
                            handleAskAiFromMenu({
                              kind: 'component',
                              component: comp,
                              templateTitle: template.title,
                              boardName: template.boardName,
                              prompt: `Jelaskan apa nama komponen "${comp.name}", pinout, dan fungsinya pada proyek ${template.title}.`,
                            });
                          }}
                          className="text-[10px] px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-semibold cursor-pointer shrink-0"
                        >
                          Tanya AI
                        </button>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed mb-2">
                        {comp.functionSummary}
                      </p>

                      {comp.specs && (
                        <p className="text-[11px] text-slate-400 mb-2">
                          <span className="text-slate-500">Spesifikasi:</span> {comp.specs}
                        </p>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-2 border-t border-[#32343e]">
                        {(comp.pins || []).map((p, idx) => (
                          <div key={idx} className="text-[11px] flex items-center gap-1.5">
                            <span className="font-mono font-semibold text-sky-400">{p.pin}</span>
                            <span className="text-slate-500">→</span>
                            <span className="text-slate-300 truncate">{p.target}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'guide' && (
              <div className="h-full overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
                <div className="p-3 rounded bg-[#212229] border border-[#32343e] space-y-2">
                  <h3 className="text-sm font-bold text-white">{template.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{template.description}</p>
                  <div className="pt-2 flex flex-wrap gap-3 text-[11px] text-slate-400">
                    <span>Level: <strong className="text-amber-300">{template.level}</strong></span>
                    <span>Protokol: <strong className="text-cyan-300">{template.protocol}</strong></span>
                    <span>Estimasi: <strong className="text-emerald-300">{template.estimatedTime}</strong></span>
                  </div>
                </div>

                <div className="p-3 rounded bg-[#212229] border border-[#32343e]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
                    Tujuan Pembelajaran
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-300">
                    {template.learningObjectives.map((obj, idx) => (
                      <li key={idx}>{obj}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Simulation Canvas + DIY Palette + Sensor Controls + Serial Monitor */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#242424] overflow-hidden">
          {/* Top Bar: Simulation Tab + Quick Template Switcher */}
          <div className="bg-[#23242b] border-b border-[#32343d] px-2 pt-1.5 flex items-center justify-between gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-t bg-[#242424] text-white text-xs font-semibold border-t-2 border-t-[#22c55e] border-x border-[#32343d] shrink-0">
              {diyMode ? 'Simulation (DIY Rakit Sendiri)' : 'Simulation'}
            </div>

            {!diyMode ? (
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
                {IOT_TEMPLATES.map((tpl) => {
                  const active = tpl.id === activePreset.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleSelectTemplate(tpl)}
                      className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#00878F] text-white'
                          : 'bg-[#1a1b20] text-slate-300 hover:bg-[#32343e]'
                      }`}
                    >
                      {tpl.title}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 pb-1">
                <span className="text-[11px] text-slate-400 hidden sm:inline">Warna Kabel:</span>
                {WIRE_COLORS.map((wc) => (
                  <button
                    key={wc.hex}
                    type="button"
                    onClick={() => setWireColor(wc.hex)}
                    style={{ backgroundColor: wc.hex }}
                    className={`w-4.5 h-4.5 rounded border cursor-pointer ${
                      wireColor === wc.hex ? 'ring-2 ring-white border-white' : 'border-white/30'
                    }`}
                    title={wc.name}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setDiyComponents([DEFAULT_DIY_BOARD]);
                    setDiyWires([]);
                    setPendingPin(null);
                    setSelectedWireIndex(null);
                    appendLog('[DIY] Papan dibersihkan.');
                  }}
                  className="ml-1 px-2 py-1 rounded bg-red-600/20 hover:bg-red-600/35 text-red-300 text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                  title="Bersihkan seluruh komponen & kabel rakitan"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Bersihkan</span>
                </button>
              </div>
            )}
          </div>

          {/* DIY Component Palette Strip (Only shown in Rakit Sendiri Mode) */}
          {diyMode && (
            <div className="px-2.5 py-1.5 bg-[#1b1c22] border-b border-[#32343d] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 shrink-0 mr-1">
                + Tambah:
              </span>
              {DIY_COMPONENT_CATALOG.map((item, i) => (
                <button
                  key={`${item.type}-${i}`}
                  type="button"
                  onClick={() => handleAddDiyComponent(item)}
                  className="px-2 py-1 rounded bg-[#272932] hover:bg-[#353845] border border-[#383a46] text-[11px] text-slate-200 whitespace-nowrap transition-colors cursor-pointer shrink-0"
                >
                  + {item.name}
                </button>
              ))}
            </div>
          )}

          {/* Main SVG Canvas */}
          <div className="flex-1 min-h-[260px] p-2 overflow-hidden flex flex-col">
            <IotSimulatorCanvas
              template={template}
              simState={simState}
              selectedComponentId={selectedComponent?.id}
              onSelectComponent={(c) => setSelectedComponent(c)}
              onComponentContextMenu={openComponentMenu}
              onToggleButton={handleToggleButton}
              onRotateEncoder={handleRotateEncoder}
              onChangePotentiometer={handleChangePotentiometer}
              onToggleRun={() => setSimState((p) => ({ ...p, running: !p.running }))}
              onOpenTemplatesModal={() => setTemplatesModalOpen(true)}
              onReset={handleResetSim}
              diyMode={diyMode}
              wiringMode={wiringMode}
              onToggleWiringMode={() => {
                setWiringMode((v) => !v);
                setPendingPin(null);
              }}
              pendingPin={pendingPin}
              onPinClick={handlePinClick}
              onMoveComponent={handleMoveDiyComponent}
              onAddComponent={handleAddDiyComponent}
              selectedWireIndex={selectedWireIndex}
              onSelectWire={(idx) => setSelectedWireIndex(idx)}
              onDeleteWire={handleDeleteDiyWire}
              onDeleteComponent={handleDeleteDiyComponent}
            />
          </div>

          {/* Bottom Strip: Interactive Controls + Serial Monitor */}
          <div className="shrink-0 bg-[#1a1b20] border-t border-[#32343d] grid grid-cols-1 xl:grid-cols-12">
            {/* Interactive Controls */}
            <div className="xl:col-span-5 p-2.5 border-b xl:border-b-0 xl:border-r border-[#32343d] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold flex items-center gap-1.5 text-slate-100">
                  <Sliders className="w-3.5 h-3.5 text-amber-400" />
                  Kontrol Interaktif & Input
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-semibold">
                  {simState.running ? 'LIVE' : 'JEDA'}
                </span>
              </div>

              {diyMode && (
                <div className="space-y-1.5 text-xs">
                  <p className="text-[11px] text-slate-300">
                    Komponen: <strong>{diyComponents.length}</strong> • Kabel: <strong>{diyWires.length}</strong>
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleButton}
                      className="flex-1 py-1.5 px-2.5 rounded bg-[#292b36] hover:bg-[#363948] text-slate-100 font-semibold cursor-pointer"
                    >
                      Simulasi Tombol ({simState.buttonPressed ? 'LOW' : 'HIGH'})
                    </button>
                    <button
                      type="button"
                      onClick={handleAskAiForDiyCode}
                      className="py-1.5 px-2.5 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Tanya AI</span>
                    </button>
                  </div>
                </div>
              )}

              {!diyMode && template.id === 'potentiometer-analog' && (
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Putaran Potensiometer (Pin A0):</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {simState.potentiometerValue} / 1023 ({((simState.potentiometerValue / 1023) * 5).toFixed(2)}V)
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1023"
                    value={simState.potentiometerValue}
                    onChange={(e) => handleChangePotentiometer(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              )}

              {!diyMode && template.id === 'wokwi-arcade-dino' && (
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between bg-[#23242c] px-2.5 py-1 rounded">
                    <span className="text-slate-300">Skor 7-Segment (TM1637):</span>
                    <span className="font-mono font-bold text-red-400 text-sm">
                      {String(simState.encoderValue ?? 12).padStart(4, '0')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleRotateEncoder(-1)}
                      className="flex-1 py-1.5 px-2 rounded bg-[#272932] hover:bg-[#353846] text-slate-100 font-semibold cursor-pointer"
                    >
                      ↺ Putar Kiri (-1)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRotateEncoder(1)}
                      className="flex-1 py-1.5 px-2 rounded bg-[#272932] hover:bg-[#353846] text-slate-100 font-semibold cursor-pointer"
                    >
                      ↻ Putar Kanan (+1)
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleButton}
                      className="py-1.5 px-2.5 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>SW</span>
                    </button>
                  </div>
                </div>
              )}

              {!diyMode && template.id === 'led-button-control' && (
                <div className="space-y-1.5 text-xs">
                  <label className="flex items-center justify-between cursor-pointer text-slate-200">
                    <span>Auto Blink (Pin D13)</span>
                    <input
                      type="checkbox"
                      checked={simState.autoBlink}
                      onChange={(e) =>
                        setSimState((p) => ({ ...p, autoBlink: e.target.checked }))
                      }
                      className="accent-amber-500"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleToggleButton}
                    className="w-full py-1.5 px-3 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                  >
                    Tekan Push Button (D2)
                  </button>
                </div>
              )}

              {!diyMode && template.id === 'transistor-driver' && (
                <div className="space-y-1.5 text-xs">
                  <p className="text-[11px] text-slate-400">
                    Klik tombol D2 untuk mengirim arus ke kaki Basis (B) Transistor 2N2222.
                  </p>
                  <button
                    type="button"
                    onClick={handleToggleButton}
                    className="w-full py-1.5 px-3 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                  >
                    {simState.buttonPressed ? 'Matikan Transistor (D9 LOW)' : 'Aktifkan Transistor 2N2222 (D9 HIGH)'}
                  </button>
                </div>
              )}

              {!diyMode && template.id === 'traffic-light' && (
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between px-2.5 py-1 rounded bg-[#23242c]">
                    <span className="text-slate-300">Fase Aktif:</span>
                    <span className="font-bold text-white">
                      {simState.trafficPhase} ({simState.trafficCountdown}s)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleButton}
                    className="w-full py-1.5 px-3 rounded bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
                  >
                    Minta Penyeberangan (D2)
                  </button>
                </div>
              )}

              {!diyMode && template.id === 'ultrasonic-servo-gate' && (
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Jarak Objek (HC-SR04)</span>
                    <span className="font-bold text-cyan-400">
                      {simState.distanceCm.toFixed(0)} cm
                    </span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="150"
                    value={simState.distanceCm}
                    onChange={(e) =>
                      setSimState((p) => ({ ...p, distanceCm: Number(e.target.value) }))
                    }
                    className="w-full accent-amber-500"
                  />
                </div>
              )}

              {!diyMode && (template.id === 'smart-climate-lcd' || template.id === 'esp32-mqtt-smarthome') && (
                <div className="space-y-1.5 text-xs">
                  <div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Suhu (DHT22)</span>
                      <span className="font-bold text-amber-400">
                        {simState.temperature.toFixed(1)}°C
                      </span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="45"
                      step="0.5"
                      value={simState.temperature}
                      onChange={(e) =>
                        setSimState((p) => ({ ...p, temperature: Number(e.target.value) }))
                      }
                      className="w-full accent-amber-500"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <span className="text-slate-300">Kelembaban</span>
                        <span className="font-bold">{Math.round(simState.humidity)}%</span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="95"
                        value={simState.humidity}
                        onChange={(e) =>
                          setSimState((p) => ({ ...p, humidity: Number(e.target.value) }))
                        }
                        className="w-full accent-cyan-500"
                      />
                    </div>
                    {template.id === 'esp32-mqtt-smarthome' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSimState((p) => {
                            const next = !p.relayOn;
                            appendLog(`MQTT CMD actuators/home/relay -> ${next ? 'ON' : 'OFF'}`);
                            return { ...p, relayOn: next };
                          });
                        }}
                        className={`px-2.5 py-1.5 rounded font-semibold flex items-center gap-1 cursor-pointer shrink-0 ${
                          simState.relayOn
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#2c2c34] text-slate-200'
                        }`}
                      >
                        <Wifi className="w-3.5 h-3.5" />
                        <span>Relay: {simState.relayOn ? 'ON' : 'OFF'}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {!diyMode && template.id === 'ldr-smart-streetlight' && (
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Cahaya (LDR)</span>
                    <span className="font-bold text-amber-400">{simState.luxLevel} lux</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    value={simState.luxLevel}
                    onChange={(e) =>
                      setSimState((p) => ({ ...p, luxLevel: Number(e.target.value) }))
                    }
                    className="w-full accent-amber-500"
                  />
                </div>
              )}
            </div>

            {/* Serial Monitor */}
            <div className="xl:col-span-7 p-2.5 bg-[#0d1117] flex flex-col">
              <div className="flex items-center justify-between pb-1 mb-1 border-b border-slate-800">
                <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  Serial Monitor {template.board === 'esp32' ? '& MQTT' : '(9600 baud)'}
                </span>
                <button
                  type="button"
                  onClick={() => setSerialLogs([])}
                  className="text-[10px] text-slate-400 hover:text-white cursor-pointer"
                >
                  Bersihkan
                </button>
              </div>
              <div className="overflow-y-auto font-mono text-[11px] text-emerald-400 space-y-0.5 h-[80px] custom-scrollbar">
                {serialLogs.map((log, idx) => (
                  <div key={idx} className="break-all">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* FAR RIGHT DRAWER: Built-in IoT AI Tutor */}
        <IotAiTutorPanel
          isOpen={tutorOpen}
          onClose={() => setTutorOpen(false)}
          template={template}
          currentCode={displayedCode}
          contextItem={tutorContext}
          pendingPrompt={pendingPrompt}
          onPendingPromptHandled={() => setPendingPrompt(null)}
        />
      </div>

      {/* Template Picker Modal */}
      {templatesModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setTemplatesModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[82vh] bg-[#1b1c22] border border-[#383a46] rounded-md shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[#32343e] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">Pilih Proyek / Mode Simulasi IoT</h2>
                <p className="text-[11px] text-slate-400">
                  Pilih template pembelajaran lengkap atau masuk ke Mode Rakit Sendiri (DIY).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTemplatesModalOpen(false)}
                className="w-7 h-7 rounded hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 overflow-y-auto space-y-2 custom-scrollbar">
              {/* Special DIY Card */}
              <button
                type="button"
                onClick={handleEnterDiyMode}
                className={`w-full text-left p-3 rounded border transition-all cursor-pointer ${
                  diyMode
                    ? 'bg-amber-600/20 border-amber-500'
                    : 'bg-[#23242c] border-amber-500/35 hover:border-amber-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Rakit Sendiri (DIY Workbench Sandbox)</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
                    Latihan Bebas
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Tambahkan komponen sendiri (LED, Resistor, Transistor 2N2222, Buzzer, Servo, OLED, dll), tarik kabel antar pin, dan minta Permata AI bantu menulis kodenya!
                </p>
              </button>

              {IOT_TEMPLATES.map((tpl) => {
                const active = !diyMode && tpl.id === activePreset.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`w-full text-left p-3 rounded border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#00878F]/20 border-[#00979C]'
                        : 'bg-[#23242c] border-[#32343e] hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-white">{tpl.title}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-semibold">
                          {tpl.board === 'esp32' ? 'ESP32' : 'Arduino Uno R3'}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-semibold">
                          {tpl.level}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-300 mb-2">{tpl.subtitle}</p>
                    <div className="flex flex-wrap gap-1">
                      {tpl.components.map((c) => (
                        <span
                          key={c.id}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-[#18191f] text-slate-300 border border-[#32343e]"
                        >
                          {c.name}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Custom Right-Click Context Menu */}
      <IotContextMenu
        menu={contextMenu}
        onClose={() => setContextMenu(null)}
        onAskAi={handleAskAiFromMenu}
      />
    </div>
  );
}
