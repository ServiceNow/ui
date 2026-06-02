/**
 * Tiny pub/sub store for form data.
 *
 * - Widgets call `store.setField(name, value)` on user input.
 * - The custom element subscribes once and re-emits `now-schema-form:change`
 *   events outward.
 * - The store does NOT trigger DOM re-renders on every keystroke — the
 *   native input element owns its own UI state (cursor, selection, etc.).
 *   We re-render only on full reload (schema change, programmatic data
 *   replacement).
 */

export type Listener = (data: Record<string, unknown>, lastChange?: { name: string; value: unknown }) => void

export class FormStore {
    private _data: Record<string, unknown> = {}
    private _displayValues: Record<string, string> = {}
    private listeners = new Set<Listener>()

    get data(): Record<string, unknown> {
        // Defensive copy: callers shouldn't mutate the live object.
        return { ...this._data }
    }

    get displayValues(): Record<string, string> {
        return { ...this._displayValues }
    }

    /** Replace the entire data + displayValues set without notifying. */
    reset(data: Record<string, unknown>, displayValues: Record<string, string> = {}): void {
        this._data = { ...data }
        this._displayValues = { ...displayValues }
    }

    /**
     * Replace only the data (preserve displayValues). No notification —
     * consumer-driven updates shouldn't echo back as change events.
     */
    setData(data: Record<string, unknown>): void {
        this._data = { ...data }
    }

    /** Replace only the displayValues (preserve data). No notification. */
    setDisplayValues(displayValues: Record<string, string>): void {
        this._displayValues = { ...displayValues }
    }

    /** Update a single field and notify subscribers. */
    setField(name: string, value: unknown): void {
        if (this._data[name] === value) return
        this._data[name] = value
        this.notify({ name, value })
    }

    /** Read a single field. Widgets call this on mount. */
    getField(name: string): unknown {
        return this._data[name]
    }

    /** Read a single display value (for reference widgets etc.). */
    getDisplayValue(name: string): string | undefined {
        return this._displayValues[name]
    }

    subscribe(fn: Listener): () => void {
        this.listeners.add(fn)
        return () => this.listeners.delete(fn)
    }

    private notify(lastChange?: { name: string; value: unknown }): void {
        for (const fn of this.listeners) fn(this.data, lastChange)
    }
}
