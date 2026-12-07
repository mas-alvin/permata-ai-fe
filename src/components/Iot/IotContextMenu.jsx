import React, { useEffect, useRef } from 'react';
import { Sparkles, HelpCircle, Cpu, Code2, Cable, MessageSquarePlus, Wrench } from 'lucide-react';

/**
 * Custom right-click context menu untuk Komponen IoT dan Kode Arduino/ESP32.
 */
export default function IotContextMenu({ menu, onClose, onAskAi }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const handleClose = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        onClose();
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('mousedown', handleClose);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleClose);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menu, onClose]);

  if (!menu) return null;

  const isComponent = menu.kind === 'component';
  const menuWidth = 270;
  const menuHeight = 250;
  const left = Math.min(menu.x, (typeof window !== 'undefined' ? window.innerWidth : 1200) - menuWidth - 16);
  const top = Math.min(menu.y, (typeof window !== 'undefined' ? window.innerHeight : 800) - menuHeight - 16);

  const actions = isComponent
    ? [
        {
          icon: HelpCircle,
          label: 'Ini namanya komponen apa?',
          prompt: `Ini namanya komponen apa dan bagaimana karakteristik komponen "${menu.component.name}" (${menu.component.partNumber}) ini?`,
        },
        {
          icon: Cpu,
          label: 'Fungsinya apa di rangkaian ini?',
          prompt: `Apa fungsi utama komponen "${menu.component.name}" dalam proyek "${menu.templateTitle}" dan bagaimana cara kerjanya?`,
        },
        {
          icon: Cable,
          label: 'Jelaskan pinout & cara wiring-nya',
          prompt: `Jelaskan pinout dan cara pemasangan kabel (wiring) komponen "${menu.component.name}" ke ${menu.boardName} secara mudah dipahami.`,
        },
        {
          icon: MessageSquarePlus,
          label: 'Tanya AI bebas tentang komponen ini...',
          custom: true,
        },
      ]
    : [
        {
          icon: Code2,
          label: 'Jelaskan baris/blok kode ini',
          prompt: `Jelaskan secara detail apa arti dan cara kerja kode berikut (Baris ${menu.lineRange}):\n\n\`\`\`cpp\n${menu.snippet}\n\`\`\``,
        },
        {
          icon: HelpCircle,
          label: 'Ini fungsinya apa di program?',
          prompt: `Apa fungsi potongan kode pada Baris ${menu.lineRange} ini di dalam proyek "${menu.templateTitle}"?\n\n\`\`\`cpp\n${menu.snippet}\n\`\`\``,
        },
        {
          icon: Wrench,
          label: 'Cek potensi bug & ide modifikasi',
          prompt: `Analisa potongan kode ini (Baris ${menu.lineRange}): apakah ada potensi bug atau cara memodifikasinya agar lebih baik?\n\n\`\`\`cpp\n${menu.snippet}\n\`\`\``,
        },
        {
          icon: MessageSquarePlus,
          label: 'Tanya AI bebas tentang kode ini...',
          custom: true,
        },
      ];

  return (
    <div
      ref={ref}
      style={{ left: Math.max(8, left), top: Math.max(8, top), width: menuWidth }}
      className="fixed z-50 rounded-2xl bg-white dark:bg-[#1a151e] border border-slate-200/90 dark:border-white/15 shadow-2xl py-1.5 backdrop-blur-md animate-in fade-in zoom-in-95 duration-100"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="px-3 py-1.5 border-b border-slate-100 dark:border-white/10 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">
          {isComponent ? menu.component.name : `Kode • Baris ${menu.lineRange}`}
        </span>
      </div>

      <div className="p-1 flex flex-col gap-0.5">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.label}
              type="button"
              onClick={() => {
                onAskAi({
                  kind: menu.kind,
                  component: menu.component,
                  snippet: menu.snippet,
                  lineRange: menu.lineRange,
                  prompt: act.prompt || '',
                  custom: !!act.custom,
                });
                onClose();
              }}
              className="w-full px-2.5 py-2 rounded-xl text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-amber-500/10 hover:text-amber-800 dark:hover:text-amber-300 flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <Icon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="font-medium">{act.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
