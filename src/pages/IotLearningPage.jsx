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
} from 'lucide-react';
import { IOT_TEMPLATES } from '../data/iotTemplates';
import IotSimulatorCanvas from '../components/Iot/IotSimulatorCanvas';
import IotCodePanel from '../components/Iot/IotCodePanel';
import IotContextMenu from '../components/Iot/IotContextMenu';
import IotAiTutorPanel from '../components/Iot/IotAiTutorPanel';

function buildInitialSimState(template) {
  const defaults = template.defaultInputs || {};
  return {
    running: true,
    leds: {},
    buttonPressed: !!defaults.buttonPressed,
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

export default function IotLearningPage() {
  const outletContext = useOutletContext();
  const onToggleSidebar = outletContext?.onToggleSidebar;

  const [activeTemplateId, setActiveTemplateId] = useState(IOT_TEMPLATES[0].id);
  const template = useMemo(
    () => IOT_TEMPLATES.find((t) => t.id === activeTemplateId) || IOT_TEMPLATES[0],
    [activeTemplateId]
  );

  const [code, setCode] = useState(template.code);
  const [simState, setSimState] = useState(() => buildInitialSimState(template));
  const [serialLogs, setSerialLogs] = useState([
    `[Boot] ${template.boardName} siap — ${template.title}`,
  ]);
  const [activeTab, setActiveTab] = useState('code'); // 'code' | 'components' | 'guide'
  const [selectedComponent, setSelectedComponent] = useState(template.components[0]);
  const [contextMenu, setContextMenu] = useState(null);
  const [tutorOpen, setTutorOpen] = useState(true);
  const [tutorContext, setTutorContext] = useState(null);
  const [pendingPrompt, setPendingPrompt] = useState(null);

  const simRef = useRef(simState);
  simRef.current = simState;

  const appendLog = (line) => {
    const time = new Date().toLocaleTimeString('id-ID', { hour12: false });
    setSerialLogs((prev) => [...prev.slice(-39), `[${time}] ${line}`]);
  };

  // Reset state when switching template
  const handleSelectTemplate = (tpl) => {
    setActiveTemplateId(tpl.id);
    setCode(tpl.code);
    setSimState(buildInitialSimState(tpl));
    setSelectedComponent(tpl.components[0]);
    setSerialLogs([`[Boot] ${tpl.boardName} dimuat — ${tpl.title}`]);
    setContextMenu(null);
  };

  const handleResetSim = () => {
    setSimState(buildInitialSimState(template));
    setSerialLogs([`[Reset] ${template.boardName} di-reset ulang.`]);
  };

  // Simulation execution loop
  useEffect(() => {
    if (!simState.running) return undefined;

    const tickMs =
      template.id === 'led-button-control'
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

      if (template.id === 'led-button-control') {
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
        // Konversi lux (0..1000) ke ADC 0..1023 dan PWM 0..1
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
  }, [template.id, simState.running]);

  const handleToggleButton = () => {
    if (template.id === 'led-button-control') {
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
    } else if (template.id === 'traffic-light') {
      setSimState((prev) => ({ ...prev, pedestrianRequested: true, buttonPressed: true }));
      appendLog('Tombol Penyeberangan Ditekan!');
      setTimeout(() => setSimState((p) => ({ ...p, buttonPressed: false })), 400);
    }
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

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#f8f6f3] dark:bg-[#100d13] text-slate-800 dark:text-slate-100">
      {/* Top Bar */}
      <header className="h-13 px-3 sm:px-5 border-b border-slate-200 dark:border-[#2a222c] bg-white/90 dark:bg-[#151118] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="sm:hidden w-8 h-8 rounded-lg bg-slate-100 dark:bg-[#221c27] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
            title="Buka Sidebar"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Cpu className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                Belajar Arduino & IoT Studio
              </h1>
              <span className="hidden md:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">
                {template.boardName}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:block">
              {template.subtitle}
            </p>
          </div>
        </div>

        {/* Simulation Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSimState((p) => ({ ...p, running: !p.running }))}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              simState.running
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {simState.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{simState.running ? 'Jeda' : 'Jalankan'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetSim}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-slate-100 dark:bg-[#221c27] hover:bg-slate-200 dark:hover:bg-[#2e2635] text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
            title="Reset Simulasi"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setTutorOpen((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              tutorOpen
                ? 'bg-[#40000b] text-white'
                : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tutor AI</span>
          </button>
        </div>
      </header>

      {/* Template Selector Strip */}
      <div className="px-3 sm:px-5 py-2 border-b border-slate-200 dark:border-[#2a222c] bg-white/60 dark:bg-[#131016] flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
        {IOT_TEMPLATES.map((tpl) => {
          const active = tpl.id === template.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleSelectTemplate(tpl)}
              className={`px-3 py-1.5 rounded-xl text-left shrink-0 border transition-all cursor-pointer ${
                active
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-900 dark:text-amber-300 shadow-2xs'
                  : 'bg-white dark:bg-[#19151d] border-slate-200/80 dark:border-[#2a222c] text-slate-600 dark:text-slate-300 hover:border-amber-500/30'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold whitespace-nowrap">{tpl.title}</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-500/10 uppercase font-bold">
                  {tpl.level}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Body */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left/Center: Simulator + Interactive Controls + Code/Components */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-y-auto p-3 sm:p-4 gap-3 custom-scrollbar">
          {/* Simulator Canvas + Interactive Sensor Controls */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 shrink-0">
            <div className="xl:col-span-8">
              <IotSimulatorCanvas
                template={template}
                simState={simState}
                selectedComponentId={selectedComponent?.id}
                onSelectComponent={(c) => setSelectedComponent(c)}
                onComponentContextMenu={openComponentMenu}
                onToggleButton={handleToggleButton}
              />
            </div>

            {/* Interactive Controls & Serial Monitor */}
            <div className="xl:col-span-4 flex flex-col gap-3">
              {/* Interactive Input Controls */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#17131c] border border-slate-200 dark:border-[#2a222c] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold flex items-center gap-1.5 text-slate-800 dark:text-slate-100">
                    <Sliders className="w-3.5 h-3.5 text-amber-500" />
                    Kontrol Sensor & Input
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold">
                    {simState.running ? 'LIVE' : 'JEDA'}
                  </span>
                </div>

                {template.id === 'led-button-control' && (
                  <div className="space-y-2.5 text-xs">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span>Auto Blink (D13)</span>
                      <input
                        type="checkbox"
                        checked={simState.autoBlink}
                        onChange={(e) =>
                          setSimState((p) => ({ ...p, autoBlink: e.target.checked }))
                        }
                        className="rounded text-amber-600"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleToggleButton}
                      className="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs cursor-pointer"
                    >
                      Tekan Push Button (D2)
                    </button>
                  </div>
                )}

                {template.id === 'traffic-light' && (
                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#221c29]">
                      <span>Fase Aktif:</span>
                      <span className="font-bold">
                        {simState.trafficPhase} ({simState.trafficCountdown}s)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleButton}
                      className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs cursor-pointer"
                    >
                      Minta Penyeberangan (D2)
                    </button>
                  </div>
                )}

                {template.id === 'ultrasonic-servo-gate' && (
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span>Jarak Objek (HC-SR04)</span>
                      <span className="font-bold text-cyan-600 dark:text-cyan-400">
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
                    <p className="text-[10px] text-slate-400">
                      Geser &lt; 30 cm untuk membuka palang Servo 90°.
                    </p>
                  </div>
                )}

                {(template.id === 'smart-climate-lcd' || template.id === 'esp32-mqtt-smarthome') && (
                  <div className="space-y-2.5 text-xs">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Suhu Ruangan (DHT22)</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400">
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
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Kelembaban</span>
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
                        className={`w-full py-2 px-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                          simState.relayOn
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 dark:bg-[#251f2b] text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <Wifi className="w-3.5 h-3.5" />
                        <span>Cloud Relay: {simState.relayOn ? 'ON' : 'OFF'}</span>
                      </button>
                    )}
                  </div>
                )}

                {template.id === 'ldr-smart-streetlight' && (
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span>Cahaya Sekitar (LDR)</span>
                      <span className="font-bold text-amber-500">{simState.luxLevel} lux</span>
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
                    <p className="text-[10px] text-slate-400">
                      Geser ke kiri (malam) agar lampu jalan menyala terang via PWM.
                    </p>
                  </div>
                )}
              </div>

              {/* Serial Monitor / MQTT Telemetry */}
              <div className="flex-1 min-h-[150px] p-3 rounded-2xl bg-[#0d1117] border border-slate-700/70 flex flex-col">
                <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-800">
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
                <div className="flex-1 overflow-y-auto font-mono text-[11px] text-emerald-400 space-y-0.5 max-h-[140px] custom-scrollbar">
                  {serialLogs.map((log, idx) => (
                    <div key={idx} className="break-all">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section Tabs: Code | Components & Pins | Guide */}
          <div className="flex-1 min-h-[300px] flex flex-col gap-2">
            <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-[#2a222c] pb-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('code')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeTab === 'code'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-[#1e1923]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Kode Arduino / ESP32</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('components')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeTab === 'components'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-[#1e1923]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Komponen & Fungsi ({template.components.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('guide')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeTab === 'guide'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-[#1e1923]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Materi & Tujuan Belajar</span>
              </button>
            </div>

            <div className="flex-1 min-h-0">
              {activeTab === 'code' && (
                <IotCodePanel
                  code={code}
                  onChangeCode={setCode}
                  onCodeContextMenu={openCodeMenu}
                />
              )}

              {activeTab === 'components' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-4">
                  {template.components.map((comp) => (
                    <div
                      key={comp.id}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setSelectedComponent(comp);
                        openComponentMenu(e, comp);
                      }}
                      onClick={() => setSelectedComponent(comp)}
                      className={`p-3.5 rounded-2xl border bg-white dark:bg-[#17131c] cursor-context-menu transition-all ${
                        selectedComponent?.id === comp.id
                          ? 'border-amber-500/60 ring-1 ring-amber-500/20'
                          : 'border-slate-200 dark:border-[#2a222c] hover:border-amber-500/35'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white">{comp.name}</h4>
                          <p className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                            {comp.partNumber} • {comp.role}
                          </p>
                        </div>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#241d2b] text-slate-500 dark:text-slate-400">
                          Klik kanan → AI
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-2">
                        {comp.functionSummary}
                      </p>

                      <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-[#251f2c]">
                        {(comp.pins || []).map((p, idx) => (
                          <div key={idx} className="text-[11px] flex items-center gap-1.5">
                            <span className="font-mono font-semibold text-cyan-700 dark:text-cyan-400">
                              {p.pin}
                            </span>
                            <span className="text-slate-400">→</span>
                            <span className="text-slate-700 dark:text-slate-300">{p.target}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'guide' && (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#17131c] border border-slate-200 dark:border-[#2a222c] space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                      Tentang Proyek: {template.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {template.description}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1.5">
                      Tujuan Pembelajaran
                    </h4>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {template.learningObjectives.map((obj, idx) => (
                        <li key={idx}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-[#251f2c] text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap gap-4">
                    <span>Protokol: <strong className="text-slate-700 dark:text-slate-200">{template.protocol}</strong></span>
                    <span>Estimasi Belajar: <strong className="text-slate-700 dark:text-slate-200">{template.estimatedTime}</strong></span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Built-in IoT AI Tutor Drawer */}
        <IotAiTutorPanel
          isOpen={tutorOpen}
          onClose={() => setTutorOpen(false)}
          template={template}
          contextItem={tutorContext}
          pendingPrompt={pendingPrompt}
          onPendingPromptHandled={() => setPendingPrompt(null)}
        />
      </div>

      {/* Custom Right-Click Context Menu */}
      <IotContextMenu
        menu={contextMenu}
        onClose={() => setContextMenu(null)}
        onAskAi={handleAskAiFromMenu}
      />
    </div>
  );
}
