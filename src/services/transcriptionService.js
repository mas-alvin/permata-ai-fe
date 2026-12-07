import api from './api';

export const transcriptionService = {
  /**
   * Kirim rekaman audio ke backend Python (Whisper AI) untuk transkripsi akurat.
   * @param {Blob} audioBlob
   * @param {string} [filename='voice.webm']
   */
  async transcribe(audioBlob, filename = 'voice.webm') {
    const formData = new FormData();
    formData.append('audio', audioBlob, filename);

    const res = await api.post('/transcriptions', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
};
