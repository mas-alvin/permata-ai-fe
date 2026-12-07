import React, { useMemo, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import { Copy, Check, Code2, Edit3, Eye, Sparkles } from 'lucide-react';

export default function IotCodePanel({
  code,
  onChangeCode,
  onCodeContextMenu,
  onAskAiCode,
  defaultEditing = false,
}) {
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(defaultEditing);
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
    <div className="flex flex-col h-full rounded bg-[#14151a] border border-[#32343d] overflow-hidden">
      {/* Toolbar */}
      <div className="px-3 py-1.5 bg-[#1b1c22] border-b border-[#32343d] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span className="text-xs font-semibold text-slate-200 truncate">sketch.ino</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-medium hidden sm:inline">
            Klik kanan kode → tanya AI
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onAskAiCode && (
            <button
              type="button"
              onClick={onAskAiCode}
              className="px-2 py-1 rounded bg-amber-600/20 hover:bg-amber-600/35 border border-amber-500/30 text-amber-300 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
              title="Minta Permata AI bantu tulis atau jelaskan kode"
            >
              <Sparkles className="w-3 h-3" />
              <span className="hidden md:inline">Bantu Kode AI</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="px-2 py-1 rounded bg-[#272932] hover:bg-[#343744] text-slate-200 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
          >
            {editing ? <Eye className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
            <span>{editing ? 'Sorotan' : 'Edit Kode'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-2 py-1 rounded bg-[#272932] hover:bg-[#343744] text-slate-200 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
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
          className="flex-1 w-full bg-[#14151a] text-[#e2e8f0] font-mono text-[12px] leading-6 p-3 focus:outline-none resize-none custom-scrollbar"
          placeholder="Tulis kode Arduino C++ di sini..."
        />
      ) : (
        <div className="flex-1 overflow-auto font-mono text-[12px] leading-6 py-2 custom-scrollbar select-text">
          {highlightedLines.map((html, idx) => {
            const lineNum = idx + 1;
            const isHighlighted = activeLine === lineNum;
            return (
              <div
                key={lineNum}
                onContextMenu={(e) => handleRightClickLine(e, lineNum, lines[idx])}
                className={`flex px-3 transition-colors cursor-context-menu ${
                  isHighlighted ? 'bg-amber-500/15' : 'hover:bg-white/[0.04]'
                }`}
              >
                <span className="w-8 shrink-0 text-right pr-3 text-slate-500 select-none">
                  {lineNum}
                </span>
                <pre
                  className="language-cpp m-0 p-0 bg-transparent text-slate-200 whitespace-pre"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
