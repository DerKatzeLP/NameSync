// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createPinia } from 'pinia'
import { createMemoryHistory, type Router } from 'vue-router'
import App from '@/App.vue'
import { appConfig } from '@/app.config'
import { catalog } from '@/catalog'
import { i18n } from '@/i18n'
import { roundModes } from '@/roundWeights'
import { createAppRouter } from '@/router'
import { makeFilters } from '@/selection'
import { selectionFragment } from '@/selectionLink'
import { useSelectionStore } from '@/stores/selection'

const filters = { ...makeFilters(catalog, 'male'), letters: ['Y'] }
const selection = { filters, votes: {} }
const hash = selectionFragment({ kind: 'selection', selection })
let router: Router
let store: ReturnType<typeof useSelectionStore>
let root: HTMLDivElement
let unmount: (() => void) | undefined

async function render(path = '/', seed = false, letters = filters.letters) {
  const pinia = createPinia()
  store = useSelectionStore(pinia)
  if (seed) store.configure({ ...filters, letters }, false)
  router = createAppRouter(pinia, createMemoryHistory())
  await router.push(path)
  root = document.createElement('div')
  document.body.append(root)
  const app = createApp(App).use(pinia).use(i18n).use(router)
  app.mount(root)
  const dialog = root.querySelector('dialog')!
  dialog.showModal = () => {
    dialog.open = true
  }
  dialog.close = () => {
    dialog.open = false
    dialog.dispatchEvent(new Event('close'))
  }
  unmount = () => app.unmount()
}

function find<T extends HTMLElement = HTMLElement>(selector: string) {
  const element = root.querySelector<T>(selector)
  if (!element) throw new Error(`Missing element: ${selector}`)
  return element
}

function button(label: string) {
  const element = [...root.querySelectorAll('button')].find(
    (el) => el.textContent?.trim() === label,
  )
  if (!element) throw new Error(`Missing button: ${label}`)
  return element
}

async function click(label: string) {
  button(label).click()
  await nextTick()
}

async function submit() {
  find('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  await nextTick()
}

async function input(selector: string, value: string) {
  const element = find<HTMLInputElement>(selector)
  element.value = value
  element.dispatchEvent(new Event('input', { bubbles: true }))
  await nextTick()
}

beforeEach(() => {
  localStorage.clear()
  vi.stubEnv('VITE_DATE', '')
  vi.stubEnv('VITE_VERSION', '')
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  unmount?.()
  unmount = undefined
  root?.remove()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('NameSync-Oberfläche', () => {
  it('lässt den Modus bei einem Speicherfehler unverändert und zeigt den Fehler', async () => {
    await render()
    await clickSettings()
    const checkbox = find<HTMLInputElement>('input[aria-describedby=test-mode-help]')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('blocked')
    })
    checkbox.click()
    await nextTick()
    expect(checkbox.checked).toBe(false)
    expect(find('dialog [role=alert]').textContent).toContain('nicht gelesen oder gespeichert')
    expect(find<HTMLDialogElement>('dialog').open).toBe(true)
  })

  it('probiert mit 15 Namen einen getrennten Spielstand aus und kehrt zur echten Runde zurück', async () => {
    await render('/', true)
    store.rate('male:Yannick', 'yes')

    await clickSettings()
    find<HTMLInputElement>('input[aria-describedby=test-mode-help]').click()
    await nextTick()
    expect(store.ownSelection).toBeNull()
    expect(root.textContent).toContain('Testmodus aktiv')
    await router.push('/filter')
    expect(root.querySelector('input[name=nameList]')).toBeNull()
    root.querySelectorAll<HTMLInputElement>('input[name=gender]')[1]!.click()
    await nextTick()
    expect(root.textContent).toContain('15 passende Namen')
    await submit()
    await submit()
    await submit()
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('play'))
    expect(store.selection?.filters.nameList).toBe('test')
    const entry = store.current!
    store.rate(entry.id, 'no')

    await clickSettings()
    find<HTMLInputElement>('input[aria-describedby=test-mode-help]').click()
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('home'))
    expect(store.rating('male:Yannick')).toBe('yes')
    await clickSettings()
    find<HTMLInputElement>('input[aria-describedby=test-mode-help]').click()
    await nextTick()
    expect(store.rating(entry.id)).toBe('no')
    expect(store.reset()).toBe(true)
    expect(localStorage.getItem(appConfig.storageKey)).not.toBeNull()
    expect(localStorage.getItem(appConfig.testStorageKey)).toBeNull()
  })

  it('öffnet Issues separat und speichert Gewichte auch ohne eigenen Spielstand', async () => {
    await render()
    const issue = find<HTMLAnchorElement>('a[target="_blank"]')
    expect(issue.getAttribute('href')).toBe(appConfig.issueUrl)
    expect(issue.rel).toContain('noopener')
    expect(issue.querySelector('svg')).not.toBeNull()

    await clickSettings()
    expect(root.textContent).not.toContain('Auswahl zurücksetzen')
    const sliders = () =>
      [...root.querySelectorAll<HTMLInputElement>('input[type=range]')].map(
        (el) => el.valueAsNumber,
      )
    await input('#weight-arena', '60')
    expect(sliders()[0]).toBe(60)
    expect(sliders().reduce((total, value) => total + value, 0)).toBe(100)
    await click('Abbrechen')
    await clickSettings()
    expect(sliders()).toEqual(roundModes.map((mode) => appConfig.roundWeights[mode]))
    await input('#weight-arena', '100')
    await click('Standardwerte')
    expect(sliders()).toEqual(roundModes.map((mode) => appConfig.roundWeights[mode]))
    await input('#weight-swipe', '100')
    await submit()
    expect(find<HTMLDialogElement>('dialog').open).toBe(false)
    expect(localStorage.getItem(appConfig.preferencesStorageKey)).toBe(
      '{"arena":0,"duel":0,"swipe":100}',
    )
    store.configure({ ...filters, letters: ['E'] }, false)
    vi.spyOn(Math, 'random').mockReturnValue(0)
    await router.push('/runde')
    expect(root.querySelector('.swipe-card')).not.toBeNull()
    expect(root.querySelector('section[aria-label=Arena]')).toBeNull()
  })

  it('übernimmt Arena-Wertungen gesammelt und wechselt zu Duel und Swipe', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    await render('/runde', true, ['E'])
    const arena = find('section[aria-label=Arena]')
    const cards = [...arena.querySelectorAll('section')]
    expect(cards).toHaveLength(10)
    expect(button('Weiter').disabled).toBe(true)
    cards[0]!.querySelectorAll('button')[1]!.click()
    await nextTick()
    cards[0]!.querySelector('button')!.click()
    await nextTick()
    expect(cards[0]!.querySelector('button')?.textContent).toContain('Ja')
    for (const card of cards.slice(1)) card.querySelector('button')!.click()
    await nextTick()
    expect(store.openCount).toBe(13)
    await click('Weiter')
    expect(store.openCount).toBe(3)
    await click('Beide Nein')
    expect(store.openCount).toBe(1)
    await click('Mag ich')
    expect(store.openCount).toBe(0)
  })

  async function clickSettings() {
    find('button[aria-label=Einstellungen]').click()
    await nextTick()
  }

  it.each(['Beide Ja', 'Einzelwahl'])('wertet Duel: %s', async (choice) => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    await render('/runde', true, ['Y', 'Z'])
    const duel = find('section[aria-label=Duel]')
    if (choice === 'Beide Ja') await click(choice)
    else {
      const name = duel.querySelector('button')!.textContent!.trim()
      await click(name)
    }
    expect(store.openCount).toBe(0)
    expect(Object.values(store.selection!.votes).sort()).toEqual(
      choice === 'Beide Ja' ? ['yes', 'yes'] : ['no', 'yes'],
    )
  })

  it('lässt nur passende Filter zu und übernimmt Änderungen ohne alte Stimmen zu löschen', async () => {
    await render('/filter')
    expect(button('Weiter').disabled).toBe(true)
    await submit()
    const male = [...root.querySelectorAll<HTMLInputElement>('input[type=radio]')][1]!
    male.click()
    await nextTick()
    await submit()
    await click('Alle')
    await click('Keiner')
    await submit()
    expect(button('Runde starten').disabled).toBe(true)
    await submit()
    await click('Zurück')
    find<HTMLInputElement>('input[value=Y]').click()
    await nextTick()
    await submit()
    await submit()
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('play'))
    await click('Mag ich')
    expect(store.rating('male:Yannick')).toBe('yes')
    expect(root.textContent).toContain('Bewertet:1')
    expect(root.textContent).toContain('Offen:0')
    await router.push('/filter/bearbeiten')
    await submit()
    await click('Zurück')
    await submit()
    await submit()
    await submit()
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('play'))
    expect(store.rating('male:Yannick')).toBe('yes')
  })

  it('bearbeitet Treffer, filtert und kopiert Links mit einem manuellen Rückfall', async () => {
    await render('/ergebnisse', true)
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    try {
      await input('input[type=search]', 'nicht vorhanden')
      expect(root.textContent).toContain('Keine Namen gefunden')
      await input('input[type=search]', ' YAN ')
      expect(find('summary').textContent).toContain('Yannick')
      await click('Mag ich')
      await click('Link kopieren')
      await vi.waitFor(() => expect(root.textContent).toContain('Link kopiert.'))
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining('/link#ns='))
      await click('Mag ich nicht')
      expect(root.textContent).not.toContain('Link kopiert.')
      writeText.mockRejectedValueOnce(new Error('Clipboard unavailable'))
      await click('Link kopieren')
      await vi.waitFor(() => expect(root.textContent).toContain('manuell'))
      const field = find<HTMLInputElement>('input[readonly]')
      expect(document.activeElement).toBe(field)
      expect(field.selectionEnd).toBe(field.value.length)
    } finally {
      Reflect.deleteProperty(navigator, 'clipboard')
    }
  })

  it('behandelt fehlerhafte Links, hält eine Kopie auf Rechteseiten und verwirft sie beim Verlassen', async () => {
    await render('/unbekannt')
    expect(router.currentRoute.value.name).toBe('home')
    await router.push('/ergebnisse')
    expect(router.currentRoute.value.name).toBe('home')
    await router.push('/kopie/runde')
    expect(router.currentRoute.value.name).toBe('home')
    await router.push('/#ns=unlesbar')
    expect(find('[role=alert]').textContent).toContain('ungültig')
    await input('input[type=text]', 'kein Link')
    await submit()
    expect(find('[role=alert]').textContent).toContain('ungültig')
    await input('input[type=text]', hash)
    await submit()
    await vi.waitFor(() => expect(root.textContent).toContain('Geteilte Auswahl'))
    await click('Getrennte Kopie bearbeiten')
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('copy-results'))
    await router.push('/kopie/runde')
    await click('Mag ich nicht')
    await router.push('/datenschutz')
    expect(store.isCopy).toBe(true)
    expect(root.textContent).toContain('Lokale Auswahl und Offline-Nutzung')
    await router.push('/kopie/ergebnisse')
    expect(store.rating('male:Yannick')).toBe('no')
    await router.push('/impressum')
    expect(root.textContent).toContain('Anbieter')
    await router.push('/')
    expect(store.isCopy).toBe(false)
    expect(store.ownSelection).toBeNull()
  })

  it('hinterlegt nur beidseitige Ablehnungen rot', async () => {
    const filters = { ...makeFilters(catalog, 'male'), letters: ['Y', 'Z'] }
    const left = { filters, votes: { 'male:Yannick': 'no', 'male:Zacharias': 'no' } } as const
    const right = { filters, votes: { 'male:Yannick': 'no' } } as const
    await render(`/vergleich${selectionFragment({ kind: 'comparison', left, right })}`)

    const cards = [...root.querySelectorAll('main li')]
    expect(
      cards.find((card) => card.textContent?.includes('Yannick'))?.classList.contains('bg-petal'),
    ).toBe(true)
    expect(
      cards.find((card) => card.textContent?.includes('Zacharias'))?.classList.contains('bg-paper'),
    ).toBe(true)
  })

  it('zeigt im Vergleich den konkreten Grund für Filterausschlüsse', async () => {
    const left = {
      filters: { ...makeFilters(catalog, 'male'), letters: ['Y'] },
      votes: { 'male:Yannick': 'yes' as const },
    }
    const right = {
      filters: { ...left.filters, letters: ['Z'] },
      votes: { 'male:Yannick': 'no' as const },
    }
    await render(`/vergleich${selectionFragment({ kind: 'comparison', left, right })}`)
    const filter = find<HTMLSelectElement>('select')
    filter.value = 'all'
    filter.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(root.querySelector('li')?.textContent).toContain('Ja/Nein-Konflikt')
    filter.value = 'outside'
    filter.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(root.querySelector('li')?.textContent).toContain(
      'Außerhalb der Filter: anderer Anfangsbuchstabe',
    )
    filter.value = 'same'
    filter.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(root.textContent).toContain('Keine Namen gefunden')
  })

  it('vergleicht eigene und geteilte Stände und filtert nach fehlenden oder gleichen Bewertungen', async () => {
    await render(`/link${hash}`, true)
    store.rate('male:Yannick', 'yes')
    await click('Mit meiner Auswahl vergleichen')
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('compare'))
    expect(root.textContent).toContain('Einseitiger Favorit')
    const select = find<HTMLSelectElement>('select')
    for (const value of ['same', 'outside', 'favorite']) {
      select.value = value
      select.dispatchEvent(new Event('change', { bubbles: true }))
      await nextTick()
      expect(root.textContent).toContain('Keine Namen gefunden')
    }
    await click('Meine Auswahl verwenden')
    await submit()
    await input('form label:nth-of-type(2) input', router.currentRoute.value.hash)
    await submit()
    expect(find('[role=alert]').textContent).toContain('ungültig')
  })

  it('wartet vor dem Löschen und erhält die Auswahl, wenn der Speicher das Löschen verweigert', async () => {
    await render('/', true)
    vi.useFakeTimers()
    find('button[aria-label=Einstellungen]').click()
    await click('Auswahl zurücksetzen')
    const waiting = button(`Löschen (${appConfig.resetDelaySeconds} s)`)
    expect(waiting.disabled).toBe(true)
    await vi.advanceTimersByTimeAsync(appConfig.resetDelaySeconds * 1000)
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementationOnce(() => {
      throw new Error('Storage blocked')
    })
    await click('Löschen')
    expect(store.selection).not.toBeNull()
    expect(find('dialog [role=alert]').textContent).toContain('konnte nicht gelöscht werden')
    await click('Löschen')
    expect(store.selection).toBeNull()
    expect(find<HTMLDialogElement>('dialog').open).toBe(false)
  })

  it('rendert die FAQ als getrennte Absätze mit Hervorhebungen ohne HTML-Warnung', async () => {
    const warn = vi.spyOn(console, 'warn')
    await render('/ueber')
    const faq = find('section[aria-labelledby=faq-title]')
    const panel = [...faq.querySelectorAll('details')].find((item) =>
      item.querySelector('summary')?.textContent?.includes('Testmodus'),
    )!
    const paragraphs = panel.querySelectorAll('p')
    expect(paragraphs).toHaveLength(3)
    expect(paragraphs[0]?.querySelector('strong')?.textContent).toBe('„Testmodus“')
    expect(paragraphs[1]?.textContent).toContain('Der Testspielstand wird separat gespeichert.')
    expect(warn.mock.calls.flat().join(' ')).not.toContain('[intlify]')
  })

  it('zeigt fehlende und ungültige Build-Daten ohne Platzhalter-Schlüssel', async () => {
    await render('/ueber')
    expect(root.textContent?.match(/Nicht angegeben/g)).toHaveLength(2)
    await router.push('/')
    vi.stubEnv('VITE_DATE', 'invalid')
    vi.stubEnv('VITE_VERSION', '1.2.3')
    await router.push('/ueber')
    expect(root.textContent).toContain('Ungültiges Build-Datum')
    expect(root.textContent).toContain('1.2.3')
  })
})
