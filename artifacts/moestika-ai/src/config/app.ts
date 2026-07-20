export const APP_NAME = 'Moestika AI';
export const APP_TAGLINE =
  'AI Assistant Modern untuk Coding, Menulis, Analisis, dan Produktivitas.';

export const DEFAULT_SETTINGS = {
  modelId: 'moestika-flash',
  temperature: 0.7,
  topP: 0.95,
  maxTokens: 2048,
  streaming: true,
};

export const QUICK_PROMPTS = [
  { label: 'Buat Website', prompt: 'Buatkan saya landing page sederhana untuk toko online.' },
  { label: 'Contoh Python', prompt: 'Tunjukkan contoh kode Python untuk sorting algorithm.' },
  { label: 'Perbaiki Bug', prompt: 'Tolong bantu saya memperbaiki bug pada kode berikut.' },
  { label: 'Apa itu AI?', prompt: 'Apa itu AI dan bagaimana cara kerjanya?' },
];
