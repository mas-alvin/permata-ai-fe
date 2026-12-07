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

/**
 * Memastikan titik kursor terkunci presisi pada sumbu X atau Y dari titik sebelumnya.
 */
function snapOrthogonalPoint(anchor, rawPt) {
  if (!anchor) return { x: Math.round(rawPt.x / 2) * 2, y: Math.round(rawPt.y / 2) * 2 };
  const rx = Math.round(rawPt.x / 2) * 2;
  const ry = Math.round(rawPt.y / 2) * 2;
  const ax = Math.round(anchor.x);
  const ay = Math.round(anchor.y);
  const dx = Math.abs(rx - ax);
  const dy = Math.abs(ry - ay);
  if (dy >= dx) {
    return { x: ax, y: ry };
  }
  return { x: rx, y: ay };
}

/**
 * Menghitung polyline orthogonal 90 derajat presisi dan menyederhanakan titik segaris.
 */
export function buildOrthogonalPolyline(pts) {
  if (!pts || pts.length === 0) return '';
  const raw = [{ x: Math.round(pts[0].x), y: Math.round(pts[0].y) }];

  for (let i = 1; i < pts.length; i++) {
    const prev = raw[raw.length - 1];
    const curr = { x: Math.round(pts[i].x), y: Math.round(pts[i].y) };
    if (prev.x === curr.x && prev.y === curr.y) continue;

    if (prev.x !== curr.x && prev.y !== curr.y) {
      const prevPrev = raw.length >= 2 ? raw[raw.length - 2] : null;
      const dx = Math.abs(curr.x - prev.x);
      const dy = Math.abs(curr.y - prev.y);
      // Ikuti kelanjutan sumbu tegak lurus dari segmen sebelumnya agar tidak berbalik arah / zig-zag
      if (prevPrev && prevPrev.x === prev.x) {
        raw.push({ x: curr.x, y: prev.y });
      } else if (prevPrev && prevPrev.y === prev.y) {
        raw.push({ x: prev.x, y: curr.y });
      } else if (dy >= dx) {
        raw.push({ x: prev.x, y: curr.y });
      } else {
        raw.push({ x: curr.x, y: prev.y });
      }
    }
    raw.push(curr);
  }

  // Bersihkan titik tengah yang segaris (collinear) agar sudut 100% mulus 90°
  const clean = [];
  for (const p of raw) {
    if (clean.length >= 2) {
      const a = clean[clean.length - 2];
      const b = clean[clean.length - 1];
      if ((a.x === b.x && b.x === p.x) || (a.y === b.y && b.y === p.y)) {
        clean.pop();
      }
    }
    clean.push(p);
  }
  return clean.map((p) => `${p.x},${p.y}`).join(' ');
}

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
  wireWaypoints = [],
  onAddWireWaypoint,
  onCancelPendingWire,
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
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0, moved: false });

  const [draggingComp, setDraggingComp] = useState(null);
  const [cursorWorld, setCursorWorld] = useState(null);
  const [hoveredPin, setHoveredPin] = useState(null);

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
    if (e.button === 2 && pendingPin) {
      e.preventDefault();
      onCancelPendingWire?.();
      return;
    }
    if (e.button !== 0) return;

    // Jika sedang menarik kabel (pendingPin aktif), klik di area kosong akan menjatuhkan titik belok 90° presisi!
    if (diyMode && pendingPin) {
      const worldPt = screenToWorld(e.clientX, e.clientY);
      const lastAnchor = wireWaypoints.length > 0 ? wireWaypoints[wireWaypoints.length - 1] : pendingPin;
      const snapped = snapOrthogonalPoint(lastAnchor, worldPt);
      onAddWireWaypoint?.(snapped);
      return;
    }

    setIsPanning(true);
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
  };

  const handleSvgMouseMove = (e) => {
    if (diyMode && pendingPin) {
      const worldPt = screenToWorld(e.clientX, e.clientY);
      const lastAnchor = wireWaypoints.length > 0 ? wireWaypoints[wireWaypoints.length - 1] : pendingPin;
      setCursorWorld(snapOrthogonalPoint(lastAnchor, worldPt));
    }

    if (draggingComp && diyMode) {
      const pos = screenToWorld(e.clientX, e.clientY);
      const nextX = Math.round(pos.x - draggingComp.offsetX);
      const nextY = Math.round(pos.y - draggingComp.offsetY);
      onMoveComponent?.(draggingComp.id, nextX, nextY);
      return;
    }

    if (isPanning) {
      const rawDx = e.clientX - panStartRef.current.x;
      const rawDy = e.clientY - panStartRef.current.y;
      if (Math.abs(rawDx) > 3 || Math.abs(rawDy) > 3) {
        panStartRef.current.moved = true;
      }
      const dx = rawDx * (1 / Math.max(zoom, 0.5));
      const dy = rawDy * (1 / Math.max(zoom, 0.5));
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
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && pendingPin) {
        onCancelPendingWire?.();
      }
    };
    window.addEventListener('mouseup', handleSvgMouseUp);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mouseup', handleSvgMouseUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [pendingPin, onCancelPendingWire]);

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
            label: `${comp.name.includes('ESP32') ? 'ESP32' : 'Uno'}:${p.label}`,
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

  const liveWirePoints = useMemo(() => {
    if (!diyMode || !pendingPin || !cursorWorld) return '';
    return buildOrthogonalPolyline([pendingPin, ...wireWaypoints, cursorWorld]);
  }, [diyMode, pendingPin, wireWaypoints, cursorWorld]);

  return (
    <div className="relative w-full h-full min-h-[360px] bg-[#edf0f4] dark:bg-[#242424] border border-slate-300 dark:border-[#34363f] rounded overflow-hidden select-none transition-colors">
      {/* Top-Left Controls */}
      <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleRun}
          className={`h-8 px-2.5 rounded flex items-center gap-1.5 text-xs font-semibold shadow-sm transition-colors cursor-pointer ${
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
          className="h-8 px-2.5 rounded bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1 text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          title={diyMode ? 'Tambah Komponen 3D' : 'Pilih Template Proyek IoT'}
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          {diyMode && <span className="hidden sm:inline">Add Part</span>}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="w-8 h-8 rounded bg-white dark:bg-[#33353f] hover:bg-slate-100 dark:hover:bg-[#434654] border border-slate-300 dark:border-transparent text-slate-700 dark:text-zinc-200 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          title="Reset Simulasi"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        {diyMode && (
          <button
            type="button"
            onClick={onToggleWiringMode}
            className={`h-8 px-2.5 rounded flex items-center gap-1.5 text-xs font-semibold border shadow-sm transition-colors cursor-pointer ${
              wiringMode
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-white dark:bg-[#2f313b] hover:bg-slate-100 dark:hover:bg-[#3c3f4c] text-slate-800 dark:text-slate-200 border-slate-300 dark:border-[#454856]'
            }`}
            title="Klik pin awal, klik area kosong untuk membelokkan kabel sesuai keinginan, lalu klik pin tujuan"
          >
            <Cable className="w-3.5 h-3.5" />
            <span>{wiringMode ? (pendingPin ? 'Klik Pin Tujuan / Belok' : 'Wiring Aktif') : 'Pasang Kabel'}</span>
          </button>
        )}
      </div>

      {/* Wokwi-style Searchable Categorized 3D Add Part Popover */}
      {diyMode && addPartOpen && (
        <div
          className="absolute top-12 left-2.5 z-30 w-72 max-h-[82%] bg-white dark:bg-[#202124] border border-slate-300 dark:border-[#3c3e47] rounded shadow-2xl flex flex-col overflow-hidden"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="px-2.5 py-2 border-b border-slate-200 dark:border-[#34363e] flex items-center gap-2 bg-slate-50 dark:bg-[#1a1b1e]">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={partSearch}
              onChange={(e) => setPartSearch(e.target.value)}
              placeholder="Cari komponen (LED, RGB, PIR, MQ-2)..."
              autoFocus
              className="flex-1 bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setAddPartOpen(false)}
              className="text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-y-auto divide-y divide-slate-200 dark:divide-[#2d2e35] custom-scrollbar">
            {Object.entries(groupedCatalog).map(([category, items]) => (
              <div key={category}>
                <div className="px-3 py-1.5 bg-slate-100 dark:bg-[#191a1d] text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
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
                      className="w-full px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-white/[0.07] flex items-center gap-3 text-left transition-colors cursor-pointer"
                    >
                      <ComponentThumbnail3D type={item.type} color={item.color} ohms={item.ohms} />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                          {item.name}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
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
      <div className="absolute top-2.5 right-2.5 z-20 flex items-center bg-white/95 dark:bg-[#18191f]/90 border border-slate-300 dark:border-[#383a46] rounded shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
          className="w-7 h-7 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#2a2c36] cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="px-2 h-7 text-[11px] font-mono text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#2a2c36] border-x border-slate-300 dark:border-[#383a46] cursor-pointer"
          title="Reset Zoom 100%"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
          className="w-7 h-7 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#2a2c36] cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="w-7 h-7 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#2a2c36] border-l border-slate-300 dark:border-[#383a46] cursor-pointer"
          title="Fit & Tengah Canvas"
        >
          <Maximize2 className="w-3 h-3" />
        </button>
      </div>

      {/* Delete Selected Component / Wire Action or Cancel Active Wire */}
      {diyMode && (selectedComponentId || selectedWireIndex !== null || pendingPin) && (
        <div className="absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1.5">
          {pendingPin && (
            <button
              type="button"
              onClick={() => onCancelPendingWire?.()}
              className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold flex items-center gap-1 shadow cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Batal Tarik Kabel (Esc)</span>
            </button>
          )}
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
        className={`w-full h-full min-h-[360px] ${
          diyMode && pendingPin
            ? 'cursor-crosshair'
            : isPanning
            ? 'cursor-grabbing'
            : 'cursor-grab'
        }`}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        onWheel={handleWheel}
        onMouseDown={handleSvgMouseDown}
        onMouseMove={handleSvgMouseMove}
        onContextMenu={(e) => {
          if (diyMode && pendingPin) {
            e.preventDefault();
            onCancelPendingWire?.();
          }
        }}
      >
        <IotSvgDefs />

        {/* Dual Light/Dark Workbench Dots */}
        <rect width={VIEW_W} height={VIEW_H} fill="url(#wokwi-grid-light)" className="dark:hidden" />
        <rect width={VIEW_W} height={VIEW_H} fill="url(#wokwi-grid-dark)" className="hidden dark:block" />

        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* 3D Interactive Components (Dirender dulu agar kabel menancap rapi di atas header pin!) */}
          {template.components.map((comp) => {
            const isSelected = selectedComponentId === comp.id;
            const boxW = comp.type === 'board' ? 256 : comp.type === 'lcd1602' ? 196 : 134;
            const boxH = comp.type === 'board' ? 186 : comp.type === 'oled' ? 108 : 96;
            return (
              <g
                key={comp.id}
                transform={`translate(${comp.x}, ${comp.y})`}
                onMouseDown={(e) => {
                  if (diyMode && !wiringMode && !pendingPin && e.button === 0) {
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
                  if (pendingPin) return;
                  e.stopPropagation();
                  onSelectComponent?.(comp);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (pendingPin) {
                    onCancelPendingWire?.();
                    return;
                  }
                  onSelectComponent?.(comp);
                  onComponentContextMenu?.(e, comp);
                }}
                className={diyMode && !wiringMode && !pendingPin ? 'cursor-move' : 'cursor-context-menu'}
              >
                {isSelected && (
                  <rect
                    x="-7"
                    y="-7"
                    width={boxW}
                    height={boxH}
                    rx="3"
                    fill="rgba(59, 130, 246, 0.08)"
                    stroke="#3b82f6"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                )}
                {renderComponent3D(comp, simState, {
                  onToggleButton: pendingPin ? undefined : onToggleButton,
                  onRotateEncoder: pendingPin ? undefined : onRotateEncoder,
                  onChangePotentiometer: pendingPin ? undefined : onChangePotentiometer,
                })}
              </g>
            );
          })}

          {/* Orthogonal Jumper Wires (Di atas komponen/board PCB seperti kabel sungguhan) */}
          {(template.wires || []).map((wire, idx) => {
            const isWireSel = diyMode && selectedWireIndex === idx;
            return (
              <g
                key={idx}
                onMouseDown={(e) => {
                  if (diyMode && !pendingPin) e.stopPropagation();
                }}
                onClick={(e) => {
                  if (!diyMode || pendingPin) return;
                  e.stopPropagation();
                  onSelectWire?.(idx);
                }}
                className={diyMode && !pendingPin ? 'cursor-pointer' : ''}
              >
                {isWireSel && (
                  <polyline
                    points={wire.points || ''}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="5.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.75"
                  />
                )}
                <polyline
                  points={wire.points || ''}
                  fill="none"
                  stroke="#000000"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.22"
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

          {/* Multi-Waypoint Live Rubber-Band Wire Preview */}
          {diyMode && pendingPin && liveWirePoints && (
            <g pointerEvents="none">
              <polyline
                points={liveWirePoints}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.4"
                strokeDasharray="5 3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {wireWaypoints.map((wp, i) => (
                <circle key={i} cx={wp.x} cy={wp.y} r="3" fill="#f59e0b" stroke="#09090b" strokeWidth="0.8" />
              ))}
            </g>
          )}

          {/* Interactive Clickable Pin Hotspots (Rendered ON TOP with Hitbox Guard) */}
          {diyMode &&
            allPinHotspots.map((pin) => {
              const isStart = pendingPin?.compId === pin.compId && pendingPin?.pinId === pin.pinId;
              const isHovered = hoveredPin?.compId === pin.compId && hoveredPin?.pinId === pin.pinId;
              return (
                <g
                  key={`${pin.compId}-${pin.pinId}`}
                  onMouseEnter={() => setHoveredPin(pin)}
                  onMouseLeave={() => setHoveredPin(null)}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onPinClick?.(pin);
                  }}
                  className="cursor-crosshair"
                >
                  {/* Large Invisible Accurate Hit Area */}
                  <circle cx={pin.x} cy={pin.y} r="6.2" fill="transparent" />
                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r={isStart || isHovered ? 4.4 : wiringMode ? 3.5 : 2.5}
                    fill={
                      isStart
                        ? '#facc15'
                        : isHovered
                        ? '#22c55e'
                        : wiringMode
                        ? '#38bdf8'
                        : 'rgba(56, 189, 248, 0.45)'
                    }
                    stroke="#09090b"
                    strokeWidth="0.9"
                  />
                </g>
              );
            })}

          {/* Precision Pin Tooltip Badge When Hovering a Pin */}
          {diyMode && hoveredPin && (
            <g transform={`translate(${hoveredPin.x}, ${hoveredPin.y - 16})`} pointerEvents="none">
              <rect
                x="-38"
                y="-11"
                width="76"
                height="16"
                rx="3"
                fill="#09090b"
                stroke="#38bdf8"
                strokeWidth="0.8"
              />
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fontSize="7.5"
                fontWeight="bold"
                fill="#f8fafc"
                fontFamily="monospace"
              >
                {hoveredPin.label}
              </text>
            </g>
          )}
        </g>
      </svg>

      {/* Bottom Tip */}
      <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded bg-white/95 dark:bg-[#18191f]/90 border border-slate-300 dark:border-[#383a46] text-[10px] text-slate-700 dark:text-zinc-300 pointer-events-none shadow-sm">
        {diyMode ? (
          pendingPin ? (
            <span>
              <strong className="text-amber-600 dark:text-amber-400">Klik area kosong</strong> untuk membuat belokan kabel • <strong className="text-sky-600 dark:text-sky-400">Klik pin tujuan</strong> untuk selesai
            </span>
          ) : (
            <span>
              <strong className="text-amber-600 dark:text-amber-400">Mode Rakit:</strong> Klik pin komponen langsung / <strong className="text-sky-600 dark:text-sky-400">+ Add Part</strong> / seret komponen
            </span>
          )
        ) : (
          <span>
            <strong className="text-amber-600 dark:text-amber-400">Klik kanan</strong> komponen/kode • Scroll untuk <strong className="text-sky-600 dark:text-sky-400">Zoom</strong>
          </span>
        )}
      </div>
    </div>
  );
}
