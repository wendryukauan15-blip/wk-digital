import {
  DEFAULT_DEMO_STORE,
  DEMO_THEME_PRESETS,
  type DemoStoreSettings,
  type DemoThemePreset,
} from "@/lib/demo-store"

export const DEMO_STORE_STORAGE_KEY = "demo-store-settings-v2"
export const DEMO_STORE_UPDATED_EVENT = "demo-store-updated"

function isBrowser() {
  return typeof window !== "undefined"
}

function mergeHours(
  incoming?: Partial<DemoStoreSettings["horarios"]>
): DemoStoreSettings["horarios"] {
  if (!incoming || !Array.isArray(incoming)) {
    return DEFAULT_DEMO_STORE.horarios
  }

  return DEFAULT_DEMO_STORE.horarios.map((defaultHour, index) => ({
    ...defaultHour,
    ...(incoming[index] || {}),
  }))
}

function mergeTheme(parsed: Partial<DemoStoreSettings>) {
  const preset = parsed.themePreset || DEFAULT_DEMO_STORE.themePreset
  const presetColors = DEMO_THEME_PRESETS[preset]

  return {
    themePreset: preset,
    themeColors: {
      ...presetColors,
      ...(parsed.themeColors || {}),
    },
    corPrimaria:
      parsed.corPrimaria ||
      parsed.themeColors?.primary ||
      presetColors.primary ||
      DEFAULT_DEMO_STORE.corPrimaria,
  }
}

function mergeDemoStore(
  parsed: Partial<DemoStoreSettings>
): DemoStoreSettings {
  const theme = mergeTheme(parsed)

  return {
    ...DEFAULT_DEMO_STORE,
    ...parsed,
    ...theme,
    horarios: mergeHours(parsed.horarios),
  }
}

export function getDemoStore(): DemoStoreSettings {
  if (!isBrowser()) return DEFAULT_DEMO_STORE

  try {
    const raw = window.localStorage.getItem(DEMO_STORE_STORAGE_KEY)

    if (!raw) {
      window.localStorage.setItem(
        DEMO_STORE_STORAGE_KEY,
        JSON.stringify(DEFAULT_DEMO_STORE)
      )
      return DEFAULT_DEMO_STORE
    }

    const parsed = JSON.parse(raw) as Partial<DemoStoreSettings>
    const merged = mergeDemoStore(parsed)

    return merged
  } catch {
    return DEFAULT_DEMO_STORE
  }
}

export function saveDemoStore(data: DemoStoreSettings) {
  if (!isBrowser()) return

  const normalized = mergeDemoStore({
    ...data,
    corPrimaria: data.themeColors?.primary || data.corPrimaria,
  })

  window.localStorage.setItem(
    DEMO_STORE_STORAGE_KEY,
    JSON.stringify(normalized)
  )
  window.dispatchEvent(new Event(DEMO_STORE_UPDATED_EVENT))
}

export function updateDemoStore(partial: Partial<DemoStoreSettings>) {
  const current = getDemoStore()
  const next = mergeDemoStore({
    ...current,
    ...partial,
    themeColors: {
      ...current.themeColors,
      ...(partial.themeColors || {}),
    },
  })

  saveDemoStore(next)
  return next
}

export function applyThemePresetToStore(
  store: DemoStoreSettings,
  preset: DemoThemePreset
): DemoStoreSettings {
  const colors = DEMO_THEME_PRESETS[preset]

  return {
    ...store,
    themePreset: preset,
    corPrimaria: colors.primary,
    themeColors: {
      ...colors,
    },
  }
}

export function resetDemoStore() {
  saveDemoStore(DEFAULT_DEMO_STORE)
  return DEFAULT_DEMO_STORE
}

export function exportDemoStore() {
  return JSON.stringify(getDemoStore(), null, 2)
}

export function importDemoStore(json: string) {
  const parsed = JSON.parse(json) as Partial<DemoStoreSettings>
  const next = mergeDemoStore(parsed)
  saveDemoStore(next)
  return next
}