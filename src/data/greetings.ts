/** Saludos de la entrada. `lang` sirve para elegir la voz que lo pronuncia. */
export interface Greeting { word: string; language: string; lang: string; rtl?: boolean }

export const GREETINGS: Greeting[] = [
  { word: 'hola', language: 'español', lang: 'es-MX' },
  { word: 'hello', language: 'inglés', lang: 'en-US' },
  { word: 'bonjour', language: 'francés', lang: 'fr-FR' },
  { word: 'こんにちは', language: 'japonés', lang: 'ja-JP' },
  { word: 'hallo', language: 'alemán', lang: 'de-DE' },
  { word: 'أهلا', language: 'árabe', lang: 'ar-SA', rtl: true },
  { word: 'ciao', language: 'italiano', lang: 'it-IT' },
  { word: '你好', language: 'chino', lang: 'zh-CN' },
  { word: 'hei', language: 'noruego', lang: 'nb-NO' },
  { word: '안녕', language: 'coreano', lang: 'ko-KR' },
  { word: 'مرحبا', language: 'árabe de Líbano', lang: 'ar-LB', rtl: true },
  { word: 'olá', language: 'portugués', lang: 'pt-BR' },
  { word: 'नमस्ते', language: 'hindi', lang: 'hi-IN' },
  { word: 'привет', language: 'ruso', lang: 'ru-RU' },
];
