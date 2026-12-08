export const languages = ['ko', 'en', 'zh-cn', 'zh-tw', 'ja'] as const
export type Language = (typeof languages)[number]
import type koMessages from './locales/ko.json'

export type LocalizedText = typeof koMessages

export const languageNames: Record<Language, string> = {
  ko: '한국어',
  en: 'English',
  'zh-cn': '简体中文',
  'zh-tw': '繁體中文',
  ja: '日本語',
}

const messageLoaders: Record<Language, () => Promise<LocalizedText>> = {
  ko: () => import('./locales/ko.json').then(({ default: messages }) => messages),
  en: () => import('./locales/en.json').then(({ default: messages }) => messages),
  'zh-cn': () => import('./locales/zh-cn.json').then(({ default: messages }) => messages),
  'zh-tw': () => import('./locales/zh-tw.json').then(({ default: messages }) => messages),
  ja: () => import('./locales/ja.json').then(({ default: messages }) => messages),
}

export function loadMessages(language: Language): Promise<LocalizedText> {
  return messageLoaders[language]()
}

export function normalizeLanguage(value?: string): Language {
  const normalized = value?.toLowerCase()
  if (normalized === 'jp') return 'ja'
  return languages.includes(normalized as Language) ? normalized as Language : 'ko'
}
