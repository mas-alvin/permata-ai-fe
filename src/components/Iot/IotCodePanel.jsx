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
    return lines.map((line) => (grammar ? Prism.highlight(line || '', grammar, 'cpp') : line));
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
    onCodeContextMenu?.(e, {
      snippet: lineText.trim() || code.slice(0, 200),
      lineRange: `${lineNum}`,
    });
  };

  return (
    <div className="flex flex-col h-full rounded bg-white dark:bg-[#14151a] border border-slate-200 dark:border-[#32343d] overflow-hidden">
      {/* Light/Dark VS Code token rules scoped to .iot-code-viewer */}
      <style>{`
        .iot-code-viewer code { background: transparent !important; padding: 0 !important; margin: 0 !important; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important; }
        .iot-code-viewer .token.comment, .iot-code-viewer .token.prolog { color: #008000; }
        .iot-code-viewer .token.keyword, .iot-code-viewer .token.boolean { color: #0000ff; }
        .iot-code-viewer .token.string, .iot-code-viewer .token.char { color: #a31515; }
        .iot-code-viewer .token.function { color: #795e26; }
        .iot-code-viewer .token.number { color: #098658; }
        .iot-code-viewer .token.operator, .iot-code-viewer .token.punctuation { color: #383a42; }
        .dark .iot-code-viewer .token.comment, .dark .iot-code-viewer .token.prolog { color: #6a9955; }
        .dark .iot-code-viewer .token.keyword, .dark .iot-code-viewer .token.boolean { color: #569cd6; }
        .dark .iot-code-viewer .token.string, .dark .iot-code-viewer .token.char { color: #ce9178; }
        .dark .iot-code-viewer .token.function { color: #dcdcaa; }
        .dark .iot-code-viewer .token.number { color: #b5cea8; }
        .dark .iot-code-viewer .token.operator, .dark .iot-code-viewer .token.punctuation { color: #d4d4d4; }
      `}</style>

      {/* Toolbar */}
      <div className="px-3 py-1.5 bg-slate-50 dark:bg-[#1b1c22] border-b border-slate-200 dark:border-[#32343d] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
            sketch.ino
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-medium hidden sm:inline">
            Klik kanan kode → tanya AI
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onAskAiCode && (
            <button
              type="button"
              onClick={onAskAiCode}
              className="px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-700 dark:text-amber-300 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
              title="Minta Permata AI bantu tulis atau jelaskan kode"
            >
              <Sparkles className="w-3 h-3" />
              <span className="hidden md:inline">Bantu Kode AI</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="px-2 py-1 rounded bg-slate-200/80 dark:bg-[#272932] hover:bg-slate-300 dark:hover:bg-[#343744] text-slate-800 dark:text-slate-200 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
          >
            {editing ? <Eye className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
            <span>{editing ? 'Sorotan' : 'Edit Kode'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-2 py-1 rounded bg-slate-200/80 dark:bg-[#272932] hover:bg-slate-300 dark:hover:bg-[#343744] text-slate-800 dark:text-slate-200 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Disalin' : 'Salin'}</span>
          </button>
        </div>
      </div>

      {/* Body (Tight VS Code-style 20px rows) */}
      {editing ? (
        <textarea
          value={code}
          onChange={(e) => onChangeCode?.(e.target.value)}
          onContextMenu={handleRightClickTextarea}
          spellCheck={false}
          className="flex-1 w-full bg-white dark:bg-[#14151a] text-slate-800 dark:text-[#e2e8f0] font-mono text-[12.5px] leading-[20px] p-3 focus:outline-none resize-none custom-scrollbar"
          placeholder="Tulis kode Arduino C++ di sini..."
        />
      ) : (
        <div className="iot-code-viewer flex-1 overflow-auto font-mono text-[12.5px] leading-[20px] py-2 bg-white dark:bg-[#14151a] custom-scrollbar select-text">
          {highlightedLines.map((html, idx) => {
            const lineNum = idx + 1;
            const isHighlighted = activeLine === lineNum;
            return (
              <div
                key={lineNum}
                onContextMenu={(e) => handleRightClickLine(e, lineNum, lines[idx])}
                className={`flex items-baseline min-h-[20px] leading-[20px] px-2 transition-colors cursor-context-menu ${
                  isHighlighted
                    ? 'bg-amber-500/15'
                    : 'hover:bg-slate-100/90 dark:hover:bg-white/[0.04]'
                }`}
              >
                <span className="w-8 shrink-0 text-right pr-3 text-[11px] text-slate-400 dark:text-slate-500 select-none">
                  {lineNum}
                </span>
                <code
                  className="text-slate-800 dark:text-slate-200 whitespace-pre"
                  dangerouslySetInnerHTML={{ __html: html || ' ' }}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
