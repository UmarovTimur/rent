/**
 * Safe-area inset expressions, in one place so every layout composes them the
 * same way.
 *
 * Two independent insets exist (Bot API 8.0+):
 *  - safeAreaInset        — hardware: notch, cutout, system nav bar.
 *  - contentSafeAreaInset — Telegram's own floating close/⋮ buttons. It is 0 in
 *                           normal mode (Telegram's header sits above the
 *                           webview) and only becomes non-zero in fullscreen.
 *
 * Three sources report these, and we take whichever is largest:
 *   --app-*                 written by useTelegramSafeArea from the JS API
 *   --tg-*                  set natively by Telegram clients on Bot API 8.0+
 *   env(safe-area-inset-*)  the browser's own value for the notch
 *
 * `max()` rather than a var() fallback chain, because a fallback only applies
 * when a variable is *unset* — not when it is set to 0. Telegram reports
 * safeAreaInset.top = 0 outside fullscreen, which would otherwise pin the whole
 * expression to 0 and slide content under the device's status bar.
 *
 * env() only reports real values when index.html sets viewport-fit=cover.
 */
export const INSET_TOP =
    'max(var(--app-inset-top, 0px), var(--tg-safe-area-inset-top, 0px), env(safe-area-inset-top, 0px))'

export const INSET_BOTTOM =
    'max(var(--app-inset-bottom, 0px), var(--tg-safe-area-inset-bottom, 0px), env(safe-area-inset-bottom, 0px))'

export const CONTENT_INSET_TOP =
    'max(var(--app-content-inset-top, 0px), var(--tg-content-safe-area-inset-top, 0px))'

export const CONTENT_INSET_BOTTOM =
    'max(var(--app-content-inset-bottom, 0px), var(--tg-content-safe-area-inset-bottom, 0px))'

/** Clears the notch *and* Telegram's overlay buttons, plus `extra` breathing room. */
export const insetTop = (extra = '0px') =>
    `calc(${INSET_TOP} + ${CONTENT_INSET_TOP} + ${extra})`

/**
 * Clears only the device's status bar, deliberately sitting *level with*
 * Telegram's floating buttons rather than below them.
 *
 * For headers whose content lives in the middle: Telegram's controls hug the
 * left and right edges in fullscreen, so a centred title shares the row with
 * them instead of wasting a strip of screen. Anything with edge-aligned
 * controls of its own must use `insetTop()` instead, or the two will collide.
 */
export const insetTopSystem = (extra = '0px') =>
    `calc(${INSET_TOP} + ${extra})`

/**
 * Height of Telegram's floating close/⌄/⋮ buttons.
 *
 * They sit immediately *above* the line where content may start, so this plus
 * `insetTopControlsRow()` below is what puts a header row on their axis.
 */
export const CONTROLS_ROW_HEIGHT = '44px'

/**
 * Top padding that lands a row's *bottom edge* on the content-start line — so a
 * row of CONTROLS_ROW_HEIGHT, centred, sits exactly on Telegram's buttons.
 *
 * Why bottom-aligned rather than centred in the whole inset: on Android both
 * safeAreaInset.top and env(safe-area-inset-top) report 0, and
 * contentSafeAreaInset.top is measured from the top of the webview — so it
 * covers the status bar *and* the buttons, with no way to tell where one ends.
 * Centring in that whole strip lands the content between the status bar and the
 * buttons instead of on them. The buttons' own height is the one thing that is
 * stable, and anchoring to the bottom needs only that.
 *
 * Clamped at 0 so a small inset can never produce negative padding.
 */
export const insetTopControlsRow = () =>
    `max(0px, calc(${INSET_TOP} + ${CONTENT_INSET_TOP} - ${CONTROLS_ROW_HEIGHT}))`

/** Clears the home indicator / gesture bar, plus `extra` breathing room. */
export const insetBottom = (extra = '0px') =>
    `calc(${INSET_BOTTOM} + ${CONTENT_INSET_BOTTOM} + ${extra})`

/** Geometry of the floating bottom navigation bar. */
export const NAV_BAR_HEIGHT = 64
export const NAV_BAR_GAP = 12
/**
 * Inset from the left and right screen edges — separate from NAV_BAR_GAP so the
 * bar can be narrowed without also moving it up or down. NAV_SPACE below stays
 * correct either way, since it only depends on the vertical measurements.
 */
export const NAV_BAR_SIDE_GAP = 24

/**
 * Vertical space the fixed nav bar occupies, including the device's home
 * indicator. Scrollable content pads by this; full-height tabs subtract it.
 */
export const NAV_SPACE = insetBottom(
    `${NAV_BAR_HEIGHT + NAV_BAR_GAP * 2}px`
)
