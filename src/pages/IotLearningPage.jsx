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
    encoderValue: defaults.encoderValue ?? 12,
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
  const [activeTab, setActiveTab] = useState('code'); // 'code' | 'diagram' | 'components' | 'guide'
  const [selectedComponent, setSelectedComponent] = useState(template.components[0]);
  const [contextMenu, setContextMenu] = useState(null);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorContext, setTutorContext] = useState(null);
  const [pendingPrompt, setPendingPrompt] = useState(null);
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);

  const simRef = useRef(simState);
  simRef.current = simState;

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
    setActiveTemplateId(tpl.id);
    setCode(tpl.code);
    setSimState(buildInitialSimState(tpl));
    setSelectedComponent(tpl.components[0]);
    setSerialLogs([`[Boot] ${tpl.boardName} dimuat — ${tpl.title}`]);
    setContextMenu(null);
    setTemplatesModalOpen(false);
  };

  const handleResetSim = () => {
    setSimState(buildInitialSimState(template));
    setSerialLogs([`[Reset] ${template.boardName} di-reset ulang.`]);
  };

  // Simulation loop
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

  useEffect(() => {
    return () => {
      if (buzzerPulseRef.current) clearTimeout(buzzerPulseRef.current);
    };
  }, []);

  const handleToggleButton = () => {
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

  const diagramLines = useMemo(
    () => (template.diagramJson || '{}').split('\n'),
    [template.diagramJson]
  );

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#1e1e1e] text-slate-100">
      {/* Compact Studio Header */}
      <header className="h-12 px-3 sm:px-4 border-b border-[#323236] bg-[#18181b] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="sm:hidden w-8 h-8 rounded-lg bg-[#27272a] flex items-center justify-center text-slate-200 cursor-pointer"
            title="Buka Sidebar"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <div className="w-7 h-7 rounded-lg bg-[#00878F]/25 border border-[#00979C]/50 text-[#38bdf8] flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xs sm:text-sm font-bold text-white truncate">
                Permata IoT Simulator
              </h1>
              <span className="hidden md:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded bg-[#00878F]/25 text-[#5eead4] border border-[#00878F]/40">
                {template.boardName}
              </span>
              <span className="hidden xl:inline-flex text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">
                {template.title}
              </span>
            </div>
          </div>
        </div>

        {/* Top Header Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setTemplatesModalOpen(true)}
            className="px-2.5 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Pilih Template Proyek IoT"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Proyek ({IOT_TEMPLATES.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSimState((p) => ({ ...p, running: !p.running }))}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              simState.running
                ? 'bg-[#22c55e] hover:bg-[#16a34a] text-white'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            }`}
          >
            {simState.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{simState.running ? 'Running' : 'Paused'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetSim}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-[#27272a] hover:bg-[#3f3f46] text-slate-200 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
            title="Reset Simulasi"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setTutorOpen((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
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

      {/* Main Split Body: Left IDE Tabs | Right Wokwi Simulation | Optional Tutor AI Drawer */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* LEFT PANE: Wokwi-Style Editor & Reference Tabs */}
        <div className="lg:w-[46%] xl:w-[45%] flex flex-col min-h-[320px] lg:min-h-0 bg-[#1e1e1e] border-b lg:border-b-0 lg:border-r border-[#333338] overflow-hidden">
          {/* Wokwi Top File Tabs Bar */}
          <div className="bg-[#e6e6e6] dark:bg-[#252526] border-b border-[#333338] px-2 pt-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`px-3 py-1.5 rounded-t-md text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                activeTab === 'code'
                  ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#00979C]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5 text-sky-400" />
              <span>sketch.ino</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('diagram')}
              className={`px-3 py-1.5 rounded-t-md text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                activeTab === 'diagram'
                  ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#00979C]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-white'
              }`}
            >
              <FileJson className="w-3.5 h-3.5 text-amber-400" />
              <span>diagram.json</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('components')}
              className={`px-3 py-1.5 rounded-t-md text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                activeTab === 'components'
                  ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#00979C]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>Komponen & Fungsi ({template.components.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`px-3 py-1.5 rounded-t-md text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                activeTab === 'guide'
                  ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#00979C]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-400" />
              <span>Materi</span>
            </button>
          </div>

          {/* Left Tab Body */}
          <div className="flex-1 min-h-0 overflow-hidden bg-[#1e1e1e]">
            {activeTab === 'code' && (
              <div className="h-full p-2">
                <IotCodePanel
                  code={code}
                  onChangeCode={setCode}
                  onCodeContextMenu={openCodeMenu}
                />
              </div>
            )}

            {activeTab === 'diagram' && (
              <div className="h-full overflow-auto p-3 font-mono text-[12px] leading-6 bg-[#1e1e1e] custom-scrollbar">
                <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400 border-b border-[#2e2e32] pb-2">
                  <span>Spesifikasi koneksi pin Wokwi (`diagram.json`)</span>
                  <span className="text-amber-400/90">Klik kanan baris untuk tanya AI</span>
                </div>
                {diagramLines.map((line, idx) => (
                  <div
                    key={idx}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      openCodeMenu(e, { snippet: line.trim() || template.diagramJson, lineRange: `${idx + 1} (diagram.json)` });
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
              <div className="h-full overflow-y-auto p-3 space-y-2.5 custom-scrollbar">
                <div className="px-3 py-2 rounded-xl bg-[#252529] border border-[#34343a] flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300">
                    Daftar lengkap komponen pada <strong className="text-white">{template.title}</strong>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 shrink-0">
                    Klik kanan → Tanya AI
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
                      className={`p-3 rounded-xl border transition-all cursor-context-menu ${
                        isSel
                          ? 'bg-[#262a33] border-[#38bdf8]/70 ring-1 ring-[#38bdf8]/30'
                          : 'bg-[#232327] border-[#323238] hover:border-slate-500'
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
                              question: `Jelaskan apa nama komponen "${comp.name}", pinout, dan fungsinya pada proyek ${template.title}.`,
                            });
                          }}
                          className="text-[10px] px-2 py-1 rounded-md bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-semibold cursor-pointer shrink-0"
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

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-2 border-t border-[#323238]">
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
              <div className="h-full overflow-y-auto p-4 space-y-4 custom-scrollbar">
                <div className="p-3.5 rounded-xl bg-[#232327] border border-[#323238] space-y-2">
                  <h3 className="text-sm font-bold text-white">{template.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{template.description}</p>
                  <div className="pt-2 flex flex-wrap gap-3 text-[11px] text-slate-400">
                    <span>
                      Level: <strong className="text-amber-300">{template.level}</strong>
                    </span>
                    <span>
                      Protokol: <strong className="text-cyan-300">{template.protocol}</strong>
                    </span>
                    <span>
                      Estimasi: <strong className="text-emerald-300">{template.estimatedTime}</strong>
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#232327] border border-[#323238]">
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

        {/* RIGHT PANE: Wokwi Simulation Canvas + Sensor Controls + Serial Monitor */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#242424] overflow-hidden">
          {/* Wokwi Simulation Tab Strip & Template Quick Pills */}
          <div className="bg-[#e6e6e6] dark:bg-[#252526] border-b border-[#333338] px-2 pt-1.5 flex items-center justify-between gap-2 shrink-0">
            <div className="px-3.5 py-1.5 rounded-t-md bg-[#242424] text-white text-xs font-semibold border-t-2 border-t-[#22c55e] shrink-0">
              Simulation
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {IOT_TEMPLATES.map((tpl) => {
                const active = tpl.id === template.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#00878F] text-white'
                        : 'bg-[#1e1e1e] text-slate-300 hover:bg-[#323236]'
                    }`}
                  >
                    {tpl.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Simulation Canvas Area */}
          <div className="flex-1 min-h-[260px] flex items-center justify-center p-2 sm:p-3 overflow-auto custom-scrollbar">
            <IotSimulatorCanvas
              template={template}
              simState={simState}
              selectedComponentId={selectedComponent?.id}
              onSelectComponent={(c) => setSelectedComponent(c)}
              onComponentContextMenu={openComponentMenu}
              onToggleButton={handleToggleButton}
              onRotateEncoder={handleRotateEncoder}
              onToggleRun={() => setSimState((p) => ({ ...p, running: !p.running }))}
              onOpenTemplatesModal={() => setTemplatesModalOpen(true)}
              onReset={handleResetSim}
            />
          </div>

          {/* Bottom Strip: Interactive Controls + Serial Monitor */}
          <div className="shrink-0 bg-[#1a1a1d] border-t border-[#323236] grid grid-cols-1 xl:grid-cols-12">
            {/* Sensor & Component Interactive Controls */}
            <div className="xl:col-span-5 p-3 border-b xl:border-b-0 xl:border-r border-[#323236] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold flex items-center gap-1.5 text-slate-100">
                  <Sliders className="w-3.5 h-3.5 text-amber-400" />
                  Kontrol Interaktif & Input
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold">
                  {simState.running ? 'LIVE' : 'JEDA'}
                </span>
              </div>

              {template.id === 'wokwi-arcade-dino' && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between bg-[#252529] px-2.5 py-1.5 rounded-lg">
                    <span className="text-slate-300">Skor 7-Segment (TM1637):</span>
                    <span className="font-mono font-bold text-red-400 text-sm">
                      {String(simState.encoderValue ?? 12).padStart(4, '0')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRotateEncoder(-1)}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#2c2c34] hover:bg-[#3a3a44] text-slate-100 font-semibold cursor-pointer"
                    >
                      ↺ Putar Kiri (-1)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRotateEncoder(1)}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#2c2c34] hover:bg-[#3a3a44] text-slate-100 font-semibold cursor-pointer"
                    >
                      ↻ Putar Kanan (+1)
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleButton}
                      className="py-1.5 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>SW</span>
                    </button>
                  </div>
                </div>
              )}

              {template.id === 'led-button-control' && (
                <div className="space-y-2 text-xs">
                  <label className="flex items-center justify-between cursor-pointer text-slate-200">
                    <span>Auto Blink (Pin D13)</span>
                    <input
                      type="checkbox"
                      checked={simState.autoBlink}
                      onChange={(e) =>
                        setSimState((p) => ({ ...p, autoBlink: e.target.checked }))
                      }
                      className="rounded accent-amber-500"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleToggleButton}
                    className="w-full py-1.5 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                  >
                    Tekan Push Button (D2)
                  </button>
                </div>
              )}

              {template.id === 'traffic-light' && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#252529]">
                    <span className="text-slate-300">Fase Aktif:</span>
                    <span className="font-bold text-white">
                      {simState.trafficPhase} ({simState.trafficCountdown}s)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleButton}
                    className="w-full py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
                  >
                    Minta Penyeberangan (D2)
                  </button>
                </div>
              )}

              {template.id === 'ultrasonic-servo-gate' && (
                <div className="space-y-1.5 text-xs">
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

              {(template.id === 'smart-climate-lcd' || template.id === 'esp32-mqtt-smarthome') && (
                <div className="space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between mb-0.5">
                      <span className="text-slate-300">Suhu Ruangan (DHT22)</span>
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
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex justify-between mb-0.5">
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
                        className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1 cursor-pointer shrink-0 ${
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

              {template.id === 'ldr-smart-streetlight' && (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Cahaya Sekitar (LDR)</span>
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
            <div className="xl:col-span-7 p-3 bg-[#0d1117] flex flex-col">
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
              <div className="overflow-y-auto font-mono text-[11px] text-emerald-400 space-y-0.5 h-[88px] custom-scrollbar">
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
          contextItem={tutorContext}
          pendingPrompt={pendingPrompt}
          onPendingPromptHandled={() => setPendingPrompt(null)}
        />
      </div>

      {/* Template Picker Modal (Blue '+' button in Wokwi Simulator) */}
      {templatesModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setTemplatesModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[82vh] bg-[#1e1e22] border border-[#383840] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[#323238] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">Pilih Proyek / Template Simulasi IoT</h2>
                <p className="text-[11px] text-slate-400">
                  Klik salah satu rangkaian lengkap di bawah ini untuk memuat kode & wiring Wokwi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTemplatesModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5 custom-scrollbar">
              {IOT_TEMPLATES.map((tpl) => {
                const active = tpl.id === template.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#00878F]/20 border-[#00979C]'
                        : 'bg-[#26262b] border-[#34343c] hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-white">{tpl.title}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-semibold">
                          {tpl.board === 'esp32' ? 'ESP32' : 'Arduino Uno R3'}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-semibold">
                          {tpl.level}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-300 mb-2">{tpl.subtitle}</p>
                    <div className="flex flex-wrap gap-1">
                      {tpl.components.map((c) => (
                        <span
                          key={c.id}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-[#1a1a1f] text-slate-300 border border-[#33333b]"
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
