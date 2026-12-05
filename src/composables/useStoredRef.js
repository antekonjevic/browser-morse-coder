import { ref, watch } from 'vue'

/** A ref persisted to localStorage. Falls back to in-memory when storage is unavailable. */
export function useStoredRef(key, defaultValue) {
  let initial = defaultValue
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) initial = JSON.parse(raw)
  } catch {
    // Storage blocked or value corrupt: keep the default.
  }

  const value = ref(initial)
  watch(value, (v) => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      // Ignore quota / privacy-mode errors.
    }
  })
  return value
}
