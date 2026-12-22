import { createI18n } from 'vue-i18n'

interface MessageTree {
  [key: string]: string | MessageTree | MessageTree[]
}

type LocaleFile = Record<string, Record<string, MessageTree>>

function loadLocaleMessages() {
  const files = import.meta.glob<LocaleFile>('./locales/**/*.locale.json', {
    eager: true,
    import: 'default',
  })
  const messages: LocaleFile = {}

  for (const [path, file] of Object.entries(files)) {
    for (const [locale, namespaces] of Object.entries(file)) {
      const target = (messages[locale] ??= {})
      for (const [namespace, translations] of Object.entries(namespaces)) {
        if (Object.hasOwn(target, namespace)) {
          throw new Error(`Duplicate translation namespace "${locale}.${namespace}" in ${path}`)
        }
        target[namespace] = translations
      }
    }
  }

  return messages
}

export const i18n = createI18n({
  legacy: false,
  locale: 'de',
  fallbackLocale: 'de',
  messages: loadLocaleMessages(),
})
