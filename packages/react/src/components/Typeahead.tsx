import React from 'react'
import { createPortal } from 'react-dom'
import { CheckIcon, MagnifyingGlassIcon, Cross2Icon } from '@radix-ui/react-icons'
import { cx } from '../lib/cx'

/**
 * Typeahead — a single-select combobox: a text input that surfaces an
 * asynchronous list of options as the user types, with keyboard navigation.
 *
 * It owns the interaction state (open / highlighted option / whether the user
 * has started typing) and the display swap between the current selection's
 * label and the live search text. Data is the caller's job: feed `options`
 * (plus `loading` / `error`) and react to `onSearch` to fetch them.
 *
 * Built from the design-system primitives — `ds-input` for the field, and a
 * popover surface + rows that mirror the Select component (so the two pickers
 * look identical in both default and DaisyUI modes) — rather than Radix
 * Popover, whose focus-trapping fights the combobox model (focus must stay in
 * the input while the list is open).
 */

export interface TypeaheadOption {
    /** Stored value (e.g. a record sys_id). */
    value: string
    /** Display label. */
    label: string
}

export interface TypeaheadProps<T extends TypeaheadOption = TypeaheadOption> {
    /** Current selection's display label, shown when the user isn't typing. */
    valueLabel?: string
    /** Currently-selected option value — marked with a check in the list. */
    selectedValue?: string
    /** Options to show. Map your data to `{ value, label }` (extra fields OK). */
    options: T[]
    /** Fired (with debouncing left to the caller) as the query changes. */
    onSearch: (query: string) => void
    /** Fired when an option is chosen. */
    onSelect: (option: T) => void
    /** Fired when the field is cleared. Omit to hide the clear affordance. */
    onClear?: () => void
    loading?: boolean
    error?: string | null
    placeholder?: string
    disabled?: boolean
    invalid?: boolean
    /** Shown while the query is empty. */
    promptMessage?: React.ReactNode
    /** Shown when a non-empty query yields no options. */
    emptyMessage?: React.ReactNode
    /** Custom option row content. Defaults to `option.label`. */
    renderOption?: (option: T) => React.ReactNode
    /** Max option rows shown before the list scrolls. Defaults to 10. */
    maxVisibleOptions?: number
    id?: string
    name?: string
    className?: string
    'aria-label'?: string
}

export function Typeahead<T extends TypeaheadOption = TypeaheadOption>({
    valueLabel = '',
    selectedValue,
    options,
    onSearch,
    onSelect,
    onClear,
    loading = false,
    error = null,
    placeholder,
    disabled,
    invalid,
    promptMessage = 'Type to search…',
    emptyMessage = 'No matches',
    renderOption,
    maxVisibleOptions = 10,
    id,
    name,
    className,
    'aria-label': ariaLabel,
}: TypeaheadProps<T>) {
    const [open, setOpen] = React.useState(false)
    // `dirty` = the user has typed since focusing, so show `search` instead of
    // the selection's label.
    const [dirty, setDirty] = React.useState(false)
    const [search, setSearch] = React.useState('')
    const [active, setActive] = React.useState(-1)

    const rootRef = React.useRef<HTMLDivElement>(null)
    const controlRef = React.useRef<HTMLDivElement>(null)
    const panelRef = React.useRef<HTMLDivElement>(null)
    const listRef = React.useRef<HTMLDivElement>(null)
    const reactId = React.useId()
    const baseId = id ?? `ds-typeahead-${reactId}`
    const listId = `${baseId}-list`
    const optionId = (i: number) => `${baseId}-opt-${i}`

    // The panel is portaled to <body> so it can't be clipped or stacked under
    // form containers; we position it ourselves from measured geometry.
    // Position is collision-aware: flips above when the panel's natural height
    // doesn't fit below, clamps horizontally, and caps its height to the
    // available space (the list then scrolls) so it never spills off-screen.
    // All values come from getBoundingClientRect + the document's client box —
    // no magic offsets.
    const [anchor, setAnchor] = React.useState<{
        left: number
        width: number
        maxHeight: number
        top?: number
        bottom?: number
    } | null>(null)

    const measure = React.useCallback(() => {
        const control = controlRef.current
        const panel = panelRef.current
        const list = listRef.current
        if (!control || !panel || !list) return

        const controlRect = control.getBoundingClientRect()
        const panelRect = panel.getBoundingClientRect()
        const listRect = list.getBoundingClientRect()
        // The layout viewport `position: fixed` is relative to. `window.inner*`
        // is correct in both standards and quirks mode, unlike
        // `documentElement.client*` (which reports content size in quirks mode).
        const viewportWidth = window.innerWidth
        const viewportHeight = window.innerHeight

        // Panel chrome = its rendered height minus the (possibly capped) list
        // height (its padding/border).
        const chrome = panelRect.height - listRect.height

        // Cap the list to `maxVisibleOptions` rows before scrolling. Measure a
        // real option row rather than assuming its height; with no options
        // (a status message) there's nothing to cap.
        const firstOption = list.querySelector<HTMLElement>('.ds-typeahead__option')
        const rowCap = firstOption
            ? firstOption.getBoundingClientRect().height * maxVisibleOptions
            : Infinity
        const desiredListHeight = Math.min(list.scrollHeight, rowCap)

        const spaceBelow = viewportHeight - controlRect.bottom
        const spaceAbove = controlRect.top
        const placeBelow = desiredListHeight + chrome <= spaceBelow || spaceBelow >= spaceAbove
        const available = placeBelow ? spaceBelow : spaceAbove

        const left = Math.max(0, Math.min(controlRect.left, viewportWidth - controlRect.width))
        setAnchor({
            left,
            width: controlRect.width,
            // Smaller of the row cap and the room available (so it never spills
            // off-screen); the list scrolls past whichever bound it hits.
            maxHeight: Math.max(0, Math.min(rowCap, available - chrome)),
            ...(placeBelow
                ? { top: controlRect.bottom }
                : { bottom: viewportHeight - controlRect.top }),
        })
    }, [maxVisibleOptions])

    // Re-measure while open, and whenever the content (and thus the panel's
    // height) changes or the page scrolls/resizes. `true` = capture, to catch
    // scrolls on nested containers too.
    React.useLayoutEffect(() => {
        if (!open) {
            setAnchor(null)
            return
        }
        measure()
        window.addEventListener('scroll', measure, true)
        window.addEventListener('resize', measure)
        return () => {
            window.removeEventListener('scroll', measure, true)
            window.removeEventListener('resize', measure)
        }
    }, [open, options, loading, error, measure])

    // Close on outside pointer interaction (the panel lives in a portal, so
    // check it explicitly alongside the field root).
    React.useEffect(() => {
        if (!open) return
        const onPointerDown = (e: PointerEvent) => {
            const target = e.target as Node
            if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return
            setOpen(false)
        }
        document.addEventListener('pointerdown', onPointerDown)
        return () => document.removeEventListener('pointerdown', onPointerDown)
    }, [open])

    // Lock background scroll while open, matching Radix Select. Compensate for
    // the removed scrollbar so the page doesn't shift. `scrollingElement`
    // works in both standards and quirks mode.
    React.useEffect(() => {
        if (!open) return
        const { body } = document
        const prevOverflow = body.style.overflow
        const prevPaddingRight = body.style.paddingRight
        const scrollbarWidth = window.innerWidth - (document.scrollingElement?.clientWidth ?? window.innerWidth)
        body.style.overflow = 'hidden'
        if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`
        return () => {
            body.style.overflow = prevOverflow
            body.style.paddingRight = prevPaddingRight
        }
    }, [open])

    // Reset the highlight whenever the option set changes.
    React.useEffect(() => setActive(-1), [options])

    // Keep the highlighted row in view.
    React.useEffect(() => {
        if (active < 0) return
        listRef.current?.querySelector(`#${CSS.escape(optionId(active))}`)?.scrollIntoView({
            block: 'nearest',
        })
        // optionId is stable for a given baseId/active.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [active])

    const inputValue = dirty ? search : valueLabel

    const runSearch = (next: string) => {
        setDirty(true)
        setSearch(next)
        setOpen(true)
        onSearch(next)
    }

    const choose = (option: T) => {
        onSelect(option)
        setOpen(false)
        setDirty(false)
        setSearch('')
        setActive(-1)
    }

    const clear = () => {
        onClear?.()
        setDirty(false)
        setSearch('')
        onSearch('')
    }

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault()
                if (!open) setOpen(true)
                setActive((i) => Math.min(i + 1, options.length - 1))
                break
            case 'ArrowUp':
                e.preventDefault()
                setActive((i) => Math.max(i - 1, 0))
                break
            case 'Enter':
                if (open && active >= 0 && options[active]) {
                    e.preventDefault()
                    choose(options[active])
                }
                break
            case 'Escape':
                if (open) {
                    e.preventDefault()
                    setOpen(false)
                }
                break
            default:
                break
        }
    }

    const showClear = Boolean(onClear) && !disabled && (dirty ? search !== '' : valueLabel !== '')

    // The popover reuses the Select's classes + structure (content → viewport →
    // item divs, no <li>) so the two pickers render identically in both default
    // and DaisyUI modes. `ds-typeahead__*` classes are kept alongside only for
    // positioning/scroll hooks and measurement.
    let panelBody: React.ReactNode
    if (loading) {
        panelBody = <div className="ds-typeahead__status">Searching…</div>
    } else if (error) {
        panelBody = (
            <div className="ds-typeahead__status ds-typeahead__status--error">{error}</div>
        )
    } else if (options.length > 0) {
        panelBody = options.map((option, i) => (
            <div
                key={option.value}
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                className={cx('ds-select-item', 'ds-typeahead__option')}
                data-highlighted={i === active || undefined}
                // Select before the input's blur so focus churn can't cancel it.
                onMouseDown={(e) => {
                    e.preventDefault()
                    choose(option)
                }}
                onMouseEnter={() => setActive(i)}
            >
                <span className="ds-select-item__indicator">
                    {option.value === selectedValue ? <CheckIcon width={12} height={12} /> : null}
                </span>
                {renderOption ? renderOption(option) : option.label}
            </div>
        ))
    } else {
        panelBody = (
            <div className="ds-typeahead__status">
                {search.trim() === '' ? promptMessage : emptyMessage}
            </div>
        )
    }

    return (
        <div className={cx('ds-typeahead', className)} ref={rootRef}>
            <div className="ds-typeahead__control" ref={controlRef}>
                <MagnifyingGlassIcon className="ds-typeahead__search-icon" aria-hidden />
                <input
                    id={baseId}
                    name={name}
                    type="text"
                    className={cx('ds-input', 'ds-typeahead__input', showClear && 'ds-typeahead__input--clearable')}
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
                    aria-label={ariaLabel}
                    aria-invalid={invalid || undefined}
                    autoComplete="off"
                    disabled={disabled}
                    placeholder={placeholder ?? 'Search…'}
                    value={inputValue}
                    onChange={(e) => runSearch(e.target.value)}
                    onFocus={(e) => {
                        setOpen(true)
                        setDirty(false)
                        // Select the shown label so the first keystroke replaces it
                        // (starts a fresh search) rather than appending to it.
                        e.currentTarget.select()
                    }}
                    onKeyDown={onKeyDown}
                />
                {showClear && (
                    <button
                        type="button"
                        className="ds-typeahead__clear"
                        aria-label="Clear"
                        // Avoid blurring the input before the click handler runs.
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={clear}
                    >
                        <Cross2Icon />
                    </button>
                )}
            </div>

            {open && typeof document !== 'undefined' &&
                createPortal(
                    <div
                        ref={panelRef}
                        className={cx('ds-select-content', 'ds-typeahead__panel')}
                        style={
                            anchor
                                ? {
                                      position: 'fixed',
                                      top: anchor.top,
                                      bottom: anchor.bottom,
                                      left: anchor.left,
                                      width: anchor.width,
                                  }
                                : // First pass: rendered (so it can be measured) but hidden
                                  // and unconstrained until `measure` sets the real anchor.
                                  { position: 'fixed', top: 0, left: 0, visibility: 'hidden' }
                        }
                    >
                        <div
                            ref={listRef}
                            id={listId}
                            role="listbox"
                            className={cx('ds-select-viewport', 'ds-typeahead__list')}
                            style={{ maxHeight: anchor?.maxHeight }}
                        >
                            {panelBody}
                        </div>
                    </div>,
                    document.body,
                )}
        </div>
    )
}
