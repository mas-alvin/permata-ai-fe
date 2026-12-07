const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8011/api';

/**
 * Header untuk request streaming. Autentikasi memakai JWT httpOnly cookie,
 * jadi fetch harus menyertakan credentials: 'include'. Token tidak bisa
 * dibaca JavaScript (memang itulah inti pencegahan XSS).
 */
function getAuthHeaders(extra = {}) {
  return {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
    ...extra,
  };
}

function fetchWithAuth(url, options = {}) {
  return fetch(url, {
    ...options,
    credentials: 'include',
    headers: getAuthHeaders(options.headers),
  });
}

/**
 * Parse an SSE stream from a fetch Response, invoking callbacks.
 * Handles `data:` payloads and the terminal `done` event which may
 * carry credits info (credits_remaining / credits_deducted).
 */
async function consumeSseStream(response, onChunk, onDone, onError) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let accumulatedContent = '';
  let creditsRemaining = null;
  let creditsDeducted = null;
  let ragSources = null;
  let hasErrored = false;
  let sawDoneEvent = false;

  const flushParts = (parts) => {
    for (const part of parts) {
      const trimmed = part.trim();
      if (!trimmed.startsWith('data:')) continue;

      const jsonStr = trimmed.replace(/^data:\s*/, '');
      if (!jsonStr || jsonStr === '[DONE]') continue;

      let json;
      try {
        json = JSON.parse(jsonStr);
      } catch {
        continue;
      }

      if (json.content) {
        accumulatedContent += json.content;
        onChunk(json.content);
      }
      if (json.error !== undefined) {
        hasErrored = true;
        onError(new Error(json.error || 'Terjadi kesalahan saat memproses respon AI.'));
        return;
      }
      if (json.done) {
        sawDoneEvent = true;
        if (typeof json.credits_remaining === 'number') {
          creditsRemaining = json.credits_remaining;
        }
        if (typeof json.credits_deducted === 'number') {
          creditsDeducted = json.credits_deducted;
        }
        if (Array.isArray(json.rag_sources)) {
          ragSources = json.rag_sources;
        }
      }
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop();
    flushParts(parts);
    if (hasErrored) return;
  }

  // Flush any remaining buffered data
  if (buffer.trim()) {
    flushParts([buffer]);
    if (hasErrored) return;
  }

  if (!accumulatedContent && !sawDoneEvent) {
    onError(new Error('Koneksi streaming terputus sebelum AI selesai merespons. Silakan coba lagi.'));
    return;
  }

  onDone({ fullContent: accumulatedContent, creditsRemaining, creditsDeducted, ragSources });
}

export async function sendMessageStream(
  conversationId,
  content,
  modelId,
  onChunk,
  onDone,
  onError,
  attachments = [],
  ragParams = null,
  signal = null
) {
  try {
    const body = { content, model_id: modelId, attachments };

    // RAG (Fase 7) — kirim sumber dokumen yang dipilih untuk percakapan.
    if (ragParams) {
      body.rag_enabled = ragParams.ragEnabled ?? false;
      body.rag_document_ids = ragParams.ragDocumentIds ?? [];
    }

    const response = await fetchWithAuth(
      `${API_BASE}/conversations/${conversationId}/messages`,
      {
        method: 'POST',
        body: JSON.stringify(body),
        signal,
      }
    );

    if (!response.ok) {
      const message = await safeExtractError(response);
      throw new Error(message);
    }

    await consumeSseStream(response, onChunk, onDone, onError);
  } catch (error) {
    if (error.name === 'AbortError') {
      return;
    }
    onError(error);
  }
}

export async function regenerateMessageStream(
  messageId,
  onChunk,
  onDone,
  onError,
  signal = null
) {
  try {
    const response = await fetchWithAuth(`${API_BASE}/messages/${messageId}/regenerate`, {
      method: 'POST',
      signal,
    });

    if (!response.ok) {
      const message = await safeExtractError(response);
      throw new Error(message);
    }

    await consumeSseStream(response, onChunk, onDone, onError);
  } catch (error) {
    if (error.name === 'AbortError') {
      return;
    }
    onError(error);
  }
}

/**
 * Beritahu backend untuk memutus proses generasi AI pada percakapan ini.
 */
export async function stopConversationStream(conversationId) {
  if (!conversationId || conversationId === 'new') return;
  try {
    await fetchWithAuth(`${API_BASE}/conversations/${conversationId}/stop`, {
      method: 'POST',
    });
  } catch (err) {
    console.warn('Gagal memanggil stop di backend:', err);
  }
}

async function safeExtractError(response) {
  try {
    const data = await response.json();
    return data.error || data.message || `HTTP error! status: ${response.status}`;
  } catch {
    return `HTTP error! status: ${response.status}`;
  }
}
