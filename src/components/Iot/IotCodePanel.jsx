import React, { useMemo, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import { Copy, Check, Code2, Edit3, Eye } from 'lucide-react';

export default function IotCodePanel({ code, onChangeCode, onCodeContextMenu }) {
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [activeLine, setActiveLine] = useState(null);

  const lines = useMemo(() => (code || '').split('\n'), [code]);

  const highlightedLines = useMemo(() => {
    const grammar = Prism.languages.cpp || Prism.languages.c || Prism.languages.clike;
    return lines.map((line) => (grammar ? Prism.highlight(line || ' ', grammar, 'cpp') : line));
  }, [lines]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleRightClickLine = (e, lineNumber, lineContent) => {
    e.preventDefault();
    setActiveLine(lineNumber);

    const selection = window.getSelection()?.toString()?.trim();
    const snippet = selection && selection.length > 2 ? selection : lineContent.trim();
    if (!snippet) return;

    const lineRange =
      selection && selection.includes('\n')
        ? `Pilihan (${selection.split('\n').length} baris)`
        : `${lineNumber}`;

    onCodeContextMenu?.(e, { snippet, lineRange });
  };

  const handleRightClickTextarea = (e) => {
    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const selected = code.slice(start, end).trim();

    if (selected) {
      const startLine = code.slice(0, start).split('\n').length;
      const endLine = code.slice(0, end).split('\n').length;
      const range = startLine === endLine ? `${startLine}` : `${startLine}-${endLine}`;
      onCodeContextMenu?.(e, { snippet: selected, lineRange: range });
      return;
    }

    const lineNum = code.slice(0, start).split('\n').length;
    const lineText = lines[lineNum - 1] || code;
    onCodeContextMenu?.(e, { snippet: lineText.trim() || code.slice(0, 200), lineRange: `${lineNum}` });
  };

  return (
    <div className="flex flex-col h-full rounded-2xl bg-[#11131a] border border-slate-700/70 overflow-hidden">
      {/* Toolbar */}
      <div className="px-3.5 py-2 bg-[#161922] border-b border-slate-700/60 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs font-semibold text-slate-200 truncate">sketch_permata.ino</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-medium hidden sm:inline">
            Klik kanan kode untuk tanya AI
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
          >
            {editing ? <Eye className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
            <span>{editing ? 'Lihat Sorotan' : 'Edit Kode'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Disalin' : 'Salin'}</span>
          </button>
        </div>
      </div>

      {/* Body */}
      {editing ? (
        <textarea
          value={code}
          onChange={(e) => onChangeCode?.(e.target.value)}
          onContextMenu={handleRightClickTextarea}
          spellCheck={false}
          className="flex-1 w-full bg-[#0d1017] text-slate-100 font-mono text-xs sm:text-[13px] leading-relaxed p-3.5 focus:outline-none resize-none"
        />
      ) : (
        <div className="flex-1 overflow-auto p-2 sm:p-3 font-mono text-xs sm:text-[13px] leading-relaxed custom-scrollbar">
          {highlightedLines.map((htmlLine, idx) => {
            const lineNum = idx + 1;
            const isHighlighted = activeLine === lineNum;
            return (
              <div
                key={lineNum}
                onContextMenu={(e) => handleRightClickLine(e, lineNum, lines[idx])}
                className={`flex items-start px-2 py-0.5 rounded cursor-context-menu transition-colors ${
                  isHighlighted
                    ? 'bg-amber-500/15 ring-1 ring-amber-500/30'
                    : 'hover:bg-white/[0.04]'
                }`}
              >
                <span className="w-8 shrink-0 text-right pr-3 text-slate-500 select-none text-[11px]">
                  {lineNum}
                </span>
                <pre className="flex-1 whitespace-pre-wrap break-words text-slate-200 m-0">
                  <code dangerouslySetInnerHTML={{ __html: htmlLine }} />
                </pre>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
