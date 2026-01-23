import { watch, type WatchStopHandle } from 'vue'
import { logger } from './LoggerService'

const DEBOUNCE_MS = 500

export class FormPersistenceService<T extends Record<string, unknown>> {
  private readonly storageKey: string
  private readonly getValues: () => T
  private readonly setValues: (values: Partial<T>, shouldValidate?: boolean) => void
  private debounceTimer: ReturnType<typeof setTimeout> | null = null
  private stopWatch: WatchStopHandle | null = null

  constructor(
    storageKey: string,
    getValues: () => T,
    setValues: (values: Partial<T>, shouldValidate?: boolean) => void
  ) {
    this.storageKey = storageKey
    this.getValues = getValues
    this.setValues = setValues
  }

  save(): void {
    if (this.debounceTimer) clearTimeout(this.debounceTimer)
    this.debounceTimer = setTimeout(() => {
      try {
        localStorage.setItem(this.storageKey, JSON.stringify(this.getValues()))
      } catch (e) {
        logger.error('Save failed:', e)
      }
    }, DEBOUNCE_MS)
  }

  load(): void {
    try {
      const stored = localStorage.getItem(this.storageKey)
      if (!stored) return

      const parsed: unknown = JSON.parse(stored)

      // Validate parsed data is an object
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        // Don't trigger validation when loading persisted values
        this.setValues(parsed as Partial<T>, false)
      } else {
        logger.warn('Invalid stored data, clearing')
        this.clear()
      }
    } catch (e) {
      logger.error('Load failed:', e)
      this.clear() // Clear corrupted data
    }
  }

  clear(): void {
    localStorage.removeItem(this.storageKey)
  }

  /** Sets up auto-save on changes and loads persisted data immediately */
  setupAutoSync(): void {
    // Load persisted data immediately (called during component setup)
    this.load()
    // Set up watcher for auto-save on changes
    this.stopWatch = watch(this.getValues, () => this.save(), { deep: true })
  }

  /** Clean up watchers and timers */
  dispose(): void {
    if (this.stopWatch) {
      this.stopWatch()
      this.stopWatch = null
    }
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
      this.debounceTimer = null
    }
  }
}
