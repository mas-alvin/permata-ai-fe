import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Send, X, Bot, User as UserIcon } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import { conversationService } from '../../services/conversationService';
import { sendMessageStream } from '../../services/chatStreamService';
import { sendGuestMessageStream } from '../../services/guestChatService';
import MarkdownRenderer from '../Message/MarkdownRenderer';
import TypingIndicator from '../Typing/TypingIndicator';

export default function IotAiTutorPanel({
  isOpen,
  onClose,
  template,
  currentCode,
  contextItem,
  pendingPrompt,
  onPendingPromptHandled,
}) {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const selectedModelId = useAppSelector((state) => state.chatStream.selectedModelId);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [partial, setPartial] = useState('');
  const [error, setError] = useState(null);

  const convIdRef = useRef(null);
  const abortRef = useRef(null);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, partial, streaming]);

  // Reset conversation when switching IoT template
  useEffect(() => {
    convIdRef.current = null;
  }, [template?.id]);

  const sendQuestion = async (userDisplayQuestion, customContext = contextItem) => {
    const trimmed = userDisplayQuestion.trim();
    if (!trimmed || streaming) return;

    setError(null);
    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', content: trimmed }]);
    setStreaming(true);
    setPartial('');

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    let contextBlock = `[Konteks Simulator IoT Permata AI]\nProyek: ${template.title}\nBoard: ${template.boardName}\nProtokol: ${template.protocol}`;

    if (template.isDiy) {
      const compSummary = (template.components || [])
        .map((c) => `${c.name} (${c.partNumber})`)
        .join(', ');
      const wireSummary = (template.wires || [])
        .map((w) => w.label || `${w.fromPin || ''} -> ${w.toPin || ''}`)
        .filter(Boolean)
        .join('; ');
      contextBlock += `\nMode: Rakit Sendiri (DIY Sandbox)\nKomponen Terpasang: ${compSummary || 'Belum ada'}\nKabel Terhubung: ${wireSummary || 'Belum ada kabel terpasang'}`;
      if (currentCode?.trim()) {
        contextBlock += `\nKode Saat Ini:\n\`\`\`cpp\n${currentCode.slice(0, 1200)}\n\`\`\``;
      }
    }

    if (customContext?.kind === 'component' && customContext.component) {
      const c = customContext.component;
      const pinText = (c.pins || []).map((p) => `${p.pin} -> ${p.target}`).join('; ');
      contextBlock += `\nKomponen Dipilih: ${c.name} (${c.partNumber})\nPeran: ${c.role}\nPinout: ${pinText}\nSpesifikasi: ${c.specs}`;
    } else if (customContext?.kind === 'code' && customContext.snippet) {
      contextBlock += `\nPotongan Kode (Baris ${customContext.lineRange}):\n\`\`\`cpp\n${customContext.snippet}\n\`\`\``;
    }

    const fullPrompt = `${contextBlock}\n\nPertanyaan Pengguna:\n${trimmed}`;

    const onChunk = (chunk) => setPartial((prev) => prev + chunk);
    const onFinish = (fullText) => {
      setStreaming(false);
      setPartial('');
      if (fullText && fullText.trim()) {
        setMessages((prev) => [
          ...prev,
          { id: Date.now() + 1, role: 'assistant', content: fullText },
        ]);
      }
    };
    const onFail = (err) => {
      setStreaming(false);
      setPartial('');
      setError(err?.message || 'Gagal menghubungi Permata AI.');
    };

    try {
      if (!isAuthenticated) {
        await sendGuestMessageStream(
          fullPrompt,
          onChunk,
          ({ fullContent }) => onFinish(fullContent),
          onFail,
          controller.signal
        );
        return;
      }

      if (!convIdRef.current) {
        const res = await conversationService.create(
          `IoT: ${template.title}`.slice(0, 30),
          selectedModelId
        );
        convIdRef.current = String(res.data.id);
      }

      await sendMessageStream(
        convIdRef.current,
        fullPrompt,
        selectedModelId,
        onChunk,
        ({ fullContent }) => onFinish(fullContent),
        onFail,
        [],
        null,
        controller.signal
      );
    } catch (err) {
      onFail(err);
    }
  };

  useEffect(() => {
    if (!pendingPrompt) return;
    if (pendingPrompt.custom) {
      setInput('');
      setTimeout(() => inputRef.current?.focus(), 80);
    } else if (pendingPrompt.prompt) {
      sendQuestion(pendingPrompt.prompt, pendingPrompt);
    }
    onPendingPromptHandled?.();
  }, [pendingPrompt]);

  if (!isOpen) return null;

  return (
    <aside className="w-full lg:w-[360px] xl:w-[400px] shrink-0 h-full flex flex-col bg-white dark:bg-[#18191f] border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-[#2e303a] overflow-hidden">
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-[#2e303a] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">Tutor AI Arduino & IoT</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
              Tanya wiring, komponen, atau minta buatkan kode
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#252630] transition-colors cursor-pointer"
          aria-label="Tutup Tutor AI"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Active Context Bar */}
      {contextItem && (
        <div className="px-3.5 py-1.5 bg-amber-500/10 border-b border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2 shrink-0">
          <span className="truncate font-medium">
            {contextItem.kind === 'component'
              ? `Komponen: ${contextItem.component?.name}`
              : `Kode: Baris ${contextItem.lineRange}`}
          </span>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
        {messages.length === 0 && !streaming && (
          <div className="text-center py-6 px-3 space-y-2 border border-dashed border-slate-300 dark:border-[#32343e] rounded">
            <Bot className="w-7 h-7 text-amber-500/80 mx-auto" />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Siap Membantu Rakit & Ngoding IoT!
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Klik kanan komponen atau kode untuk bertanya, atau tanyakan ide kode di kolom bawah (misal: &ldquo;Buatkan kode LED kedip pin 13 dengan tombol pin 2&rdquo;).
            </p>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col gap-1 ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-1 text-[10px] text-slate-400 px-0.5">
              {m.role === 'user' ? <UserIcon className="w-3 h-3" /> : <Bot className="w-3 h-3 text-amber-500" />}
              <span>{m.role === 'user' ? 'Anda' : 'Permata AI'}</span>
            </div>
            {m.role === 'user' ? (
              <div className="max-w-[92%] rounded px-3 py-2 bg-[#40000b] text-white text-xs leading-relaxed whitespace-pre-wrap">
                {m.content}
              </div>
            ) : (
              <div className="w-full text-xs">
                <MarkdownRenderer content={m.content} />
              </div>
            )}
          </div>
        ))}

        {streaming && partial && (
          <div className="w-full text-xs">
            <MarkdownRenderer content={partial} />
          </div>
        )}

        {streaming && !partial && (
          <div className="py-1">
            <TypingIndicator isResearch={true} />
          </div>
        )}

        {error && (
          <div className="p-2.5 rounded bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
            {error}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const val = input;
          setInput('');
          sendQuestion(val);
        }}
        className="p-2.5 border-t border-slate-200 dark:border-[#2e303a] bg-slate-50 dark:bg-[#1e1f27] shrink-0"
      >
        <div className="flex items-end gap-2 rounded bg-white dark:bg-[#252630] border border-slate-300 dark:border-[#383a46] p-2">
          <textarea
            ref={inputRef}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                const val = input;
                setInput('');
                sendQuestion(val);
              }
            }}
            placeholder="Tanya wiring, komponen, atau minta kode..."
            className="flex-1 bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 resize-none focus:outline-none"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            className="w-8 h-8 rounded bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
}
