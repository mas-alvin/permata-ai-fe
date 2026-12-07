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
  Search,
  X,
} from 'lucide-react';
import {
  UNO_PIN_ANCHORS,
  ESP32_PIN_ANCHORS,
  DIY_COMPONENT_CATALOG,
} from '../../data/iotTemplates';
import {
  IotSvgDefs,
  renderComponent3D,
  ComponentThumbnail3D,
} from './IotComponentSVGs';

const VIEW_W = 680;
const VIEW_H = 395;

export default function IotSimulatorCanvas({
  template,
  simState,
  selectedComponentId,
  onSelectComponent,
  onComponentContextMenu,
  onToggleButton,
  onRotateEncoder,
  onChangePotentiometer,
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
  onAddComponent,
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

  // Wokwi-style Categorized Add Part Dropdown (DIY Mode)
  const [addPartOpen, setAddPartOpen] = useState(false);
  const [partSearch, setPartSearch] = useState('');

  const groupedCatalog = useMemo(() => {
    const q = partSearch.trim().toLowerCase();
    const filtered = DIY_COMPONENT_CATALOG.filter(
      (item) =>
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q)
    );
    const groups = {};
    for (const item of filtered) {
      const cat = item.category || 'Lainnya';
      groups[cat] = groups[cat] || [];
      groups[cat].push(item);
    }
    return groups;
  }, [partSearch]);

  const screenToWorld = useCallback(
    (clientX, clientY) => {
      const svg = svgRef.current;
      if (!svg) return { x: 0, y: 0 };
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const ctm = svg.getScreenCTM();
      if (!ctm) return { x: 0, y: 0 };
      const worldPt = pt.matrixTransform(ctm.inverse());
      return {
        x: (worldPt.x - pan.x) / zoom,
        y: (worldPt.y - pan.y) / zoom,
      };
    },
    [zoom, pan]
  );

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
      {/* Top-Left Controls */}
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
          onClick={() => {
            if (diyMode) {
              setAddPartOpen((v) => !v);
            } else {
              onOpenTemplatesModal?.();
            }
          }}
          className="h-8 px-2.5 rounded bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1 text-xs font-semibold shadow transition-colors cursor-pointer"
          title={diyMode ? 'Tambah Komponen 3D' : 'Pilih Template Proyek IoT'}
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          {diyMode && <span className="hidden sm:inline">Add Part</span>}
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

      {/* Wokwi-style Searchable Categorized 3D Add Part Popover */}
      {diyMode && addPartOpen && (
        <div
          className="absolute top-12 left-2.5 z-30 w-72 max-h-[82%] bg-[#202124] border border-[#3c3e47] rounded shadow-2xl flex flex-col overflow-hidden"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="px-2.5 py-2 border-b border-[#34363e] flex items-center gap-2 bg-[#1a1b1e]">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={partSearch}
              onChange={(e) => setPartSearch(e.target.value)}
              placeholder="Cari komponen (LED, Pot, Transistor)..."
              autoFocus
              className="flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setAddPartOpen(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-y-auto divide-y divide-[#2d2e35] custom-scrollbar">
            {Object.entries(groupedCatalog).map(([category, items]) => (
              <div key={category}>
                <div className="px-3 py-1.5 bg-[#191a1d] text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {category}
                </div>
                <div className="py-1">
                  {items.map((item, idx) => (
                    <button
                      key={`${item.type}-${idx}`}
                      type="button"
                      onClick={() => {
                        onAddComponent?.(item);
                        setAddPartOpen(false);
                      }}
                      className="w-full px-3 py-1.5 hover:bg-white/[0.07] flex items-center gap-3 text-left transition-colors cursor-pointer"
                    >
                      <ComponentThumbnail3D type={item.type} color={item.color} />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-100 truncate">
                          {item.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {item.role}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top-Right Zoom & Fit Controls */}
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

      {/* 3D Circuit Canvas */}
      <svg
        ref={svgRef}
        className={`w-full h-full min-h-[360px] ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        onWheel={handleWheel}
        onMouseDown={handleSvgMouseDown}
        onMouseMove={handleSvgMouseMove}
      >
        <IotSvgDefs />

        <rect width={VIEW_W} height={VIEW_H} fill="url(#wokwi-grid)" />

        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Orthogonal Jumper Wires */}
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
                    strokeWidth="5.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.7"
                  />
                )}
                {/* Subtle wire drop shadow */}
                <polyline
                  points={wire.points || ''}
                  fill="none"
                  stroke="#000000"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.35"
                  transform="translate(1, 2)"
                />
                <polyline
                  points={wire.points || ''}
                  fill="none"
                  stroke={wire.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {/* Rubber-band Wire Preview */}
          {diyMode && wiringMode && pendingPin && cursorWorld && (
            <polyline
              points={`${pendingPin.x},${pendingPin.y} ${Math.round((pendingPin.x + cursorWorld.x) / 2)},${pendingPin.y} ${Math.round((pendingPin.x + cursorWorld.x) / 2)},${cursorWorld.y} ${cursorWorld.x},${cursorWorld.y}`}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          )}

          {/* 3D Interactive Components */}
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
                {renderComponent3D(comp, simState, {
                  onToggleButton,
                  onRotateEncoder,
                  onChangePotentiometer,
                })}
              </g>
            );
          })}

          {/* DIY Clickable Pin Hotspots */}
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

      {/* Bottom Tip */}
      <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded bg-[#18191f]/90 border border-[#383a46] text-[10px] text-zinc-300 pointer-events-none">
        {diyMode ? (
          <span>
            <strong className="text-amber-400">Mode Rakit:</strong> Klik <strong className="text-sky-400">+ Add Part</strong>, seret komponen, atau <strong className="text-sky-400">Pasang Kabel</strong>
          </span>
        ) : (
          <span>
            <strong className="text-amber-400">Klik kanan</strong> komponen/kode • Scroll untuk <strong className="text-sky-400">Zoom</strong>
          </span>
        )}
      </div>
    </div>
  );
}
