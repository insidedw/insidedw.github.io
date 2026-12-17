export const languages = ['ko', 'en'] as const
export type Language = (typeof languages)[number]
import type koMessages from './locales/ko.json'

export type LocalizedText = typeof koMessages

export const languageNames: Record<Language, string> = {
  ko: '한국어',
  en: 'English',
}

const messageLoaders: Record<Language, () => Promise<LocalizedText>> = {
  ko: () => import('./locales/ko.json').then(({ default: messages }) => messages),
  en: () => import('./locales/en.json').then(({ default: messages }) => messages),
}

export function loadMessages(language: Language): Promise<LocalizedText> {
  return messageLoaders[language]()
}

export function normalizeLanguage(value?: string): Language {
  const normalized = value?.toLowerCase()
  return languages.includes(normalized as Language) ? normalized as Language : 'ko'
}
