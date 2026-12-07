import { useCallback, useEffect, useRef, useState } from 'react';
import { transcriptionService } from '../services/transcriptionService';

/**
 * Dual-mode Speech-to-Text hook:
 * 1. 'whisper' (Server AI faster-whisper): Rekam audio jernih via MediaRecorder, lalu
 *    transkripsi di backend Python (sangat akurat untuk Bahasa Indonesia & istilah teknis).
 * 2. 'browser' (Web Speech API): Live streaming di browser tanpa duplikasi interim,
 *    dengan auto-fallback ke Whisper bila terjadi error jaringan/tidak didukung.
 */
export function useSpeechRecognition({ lang = 'id-ID', defaultEngine = 'browser', onTranscript } = {}) {
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [engine, setEngine] = useState(defaultEngine); // 'browser' | 'whisper'

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const onTranscriptRef = useRef(onTranscript);
  const manualStopRef = useRef(false);
  const committedFinalRef = useRef('');
  const sessionFinalRef = useRef('');

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const mediaSupported =
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== 'undefined';

  const supported = !!SpeechRecognitionCtor || mediaSupported;

  const stopMediaStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  };

  const startWhisperRecording = useCallback(async () => {
    if (!mediaSupported) {
      setError('Browser tidak mendukung perekaman audio mikrofon.');
      return;
    }

    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        stopMediaStream();
        mediaRecorderRef.current = null;
        setListening(false);

        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];
        if (!chunks.length) return;

        const actualMime = recorder.mimeType || 'audio/webm';
        const ext = actualMime.includes('mp4') ? 'm4a' : actualMime.includes('ogg') ? 'ogg' : 'webm';
        const blob = new Blob(chunks, { type: actualMime });

        if (blob.size < 500) {
          setError('Suara terlalu singkat atau tidak terdengar.');
          return;
        }

        setTranscribing(true);
        try {
          const data = await transcriptionService.transcribe(blob, `voice.${ext}`);
          const text = (data?.text || '').trim();
          if (text) {
            committedFinalRef.current = committedFinalRef.current
              ? `${committedFinalRef.current} ${text}`
              : text;
            onTranscriptRef.current?.(committedFinalRef.current, '');
          } else {
            setError('Tidak ada ucapan yang terdeteksi dari rekaman.');
          }
        } catch (err) {
          const msg =
            err?.response?.data?.message ||
            err?.response?.data?.detail ||
            'Gagal memproses suara di server.';
          setError(msg);
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      committedFinalRef.current = '';
      recorder.start();
      setListening(true);
    } catch (err) {
      stopMediaStream();
      setListening(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setError('Akses mikrofon ditolak. Izinkan mikrofon di pengaturan browser.');
      } else {
        setError('Gagal mengakses mikrofon.');
      }
    }
  }, [mediaSupported]);

  const startBrowserRecognition = useCallback(() => {
    if (!SpeechRecognitionCtor) {
      // Fallback otomatis ke Whisper AI bila Web Speech API tidak tersedia
      setEngine('whisper');
      startWhisperRecording();
      return;
    }
    if (recognitionRef.current) return;

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    committedFinalRef.current = '';
    sessionFinalRef.current = '';

    recognition.onresult = (event) => {
      let currentFinal = '';
      let currentInterim = '';

      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const piece = (result[0]?.transcript || '').trim();
        if (!piece) continue;
        if (result.isFinal) {
          currentFinal = currentFinal ? `${currentFinal} ${piece}` : piece;
        } else {
          currentInterim = currentInterim ? `${currentInterim} ${piece}` : piece;
        }
      }

      sessionFinalRef.current = currentFinal;
      const combinedFinal = [committedFinalRef.current, currentFinal].filter(Boolean).join(' ');
      setInterimTranscript(currentInterim);
      onTranscriptRef.current?.(combinedFinal, currentInterim);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        manualStopRef.current = true;
        setError('Akses mikrofon ditolak. Izinkan mikrofon di pengaturan browser.');
      } else if (event.error === 'network') {
        // Browser Linux/Chromium sering tidak memiliki Google Speech key -> fallback ke AI Whisper
        manualStopRef.current = true;
        try {
          recognition.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
        setListening(false);
        setEngine('whisper');
        startWhisperRecording();
      } else if (event.error === 'no-speech') {
        // Biarkan lanjut tanpa error mengganggu saat jeda sebentar
      } else if (event.error !== 'aborted') {
        setError('Terjadi kesalahan saat voice input.');
      }
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      if (sessionFinalRef.current) {
        committedFinalRef.current = [committedFinalRef.current, sessionFinalRef.current]
          .filter(Boolean)
          .join(' ');
        sessionFinalRef.current = '';
      }
      setInterimTranscript('');

      if (!manualStopRef.current) {
        try {
          recognitionRef.current = recognition;
          recognition.start();
          setListening(true);
          return;
        } catch {
          // ignore race
        }
      }
      setListening(false);
    };

    manualStopRef.current = false;
    recognitionRef.current = recognition;
    setError(null);
    try {
      recognition.start();
      setListening(true);
    } catch {
      recognitionRef.current = null;
      setError('Gagal memulai pengenalan suara.');
    }
  }, [SpeechRecognitionCtor, lang, startWhisperRecording]);

  const start = useCallback(() => {
    if (listening || transcribing) return;
    if (engine === 'whisper' || !SpeechRecognitionCtor) {
      startWhisperRecording();
    } else {
      startBrowserRecognition();
    }
  }, [engine, listening, transcribing, SpeechRecognitionCtor, startBrowserRecognition, startWhisperRecording]);

  const stop = useCallback(() => {
    manualStopRef.current = true;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      stopMediaStream();
      setListening(false);
    }
    setInterimTranscript('');
  }, []);

  const reset = useCallback(() => {
    setError(null);
    setInterimTranscript('');
    committedFinalRef.current = '';
    sessionFinalRef.current = '';
  }, []);

  useEffect(() => {
    return () => {
      manualStopRef.current = true;
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      stopMediaStream();
    };
  }, []);

  return {
    listening,
    transcribing,
    interimTranscript,
    error,
    supported,
    engine,
    setEngine,
    start,
    stop,
    reset,
  };
}

export default useSpeechRecognition;
