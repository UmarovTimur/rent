import { useEffect } from 'react'

// Telegram exposes the notch/overlay-button insets via JS; mirror them into CSS
// variables so any layout can pad content out from under Telegram's buttons.
// Shared by App.tsx and AdminApp.tsx — both render inside the same Telegram WebView.
//
// These are written under --app-* rather than Telegram's own --tg-* names, and
// only once a real number has arrived. Writing --tg-* with a `?? 0` fallback (as
// this hook used to) actively broke things: an inline style on <html> outranks
// the stylesheet Telegram sets those variables in, so every render before the
// async safe-area response masked Telegram's correct value with 0px. That is
// what made the top padding appear only sometimes.
//
// See src/utils/insets.ts for the fallback chain layouts should use.
// Height of the strip Telegram's floating close/⋮ buttons occupy in fullscreen,
// measured below the status bar. Used only as a *floor*: Android reports
// contentSafeAreaInset.top = 0 even while those buttons sit over the page, so
// trusting the reported value alone leaves the header underneath them. When the
// client does report a real value, that wins.
const FULLSCREEN_CONTROLS_HEIGHT = 56

// Height reserved for the system status bar (clock, battery, signal) while in
// fullscreen. Same problem, same shape of fix: fullscreen extends the webview
// under the status bar, but Android reports safeAreaInset.top = 0, so without a
// floor the header is drawn straight over those icons. A reported value wins.
const FULLSCREEN_STATUS_BAR_HEIGHT = 32

export function useTelegramSafeArea() {
    useEffect(() => {
        const wa = window.Telegram?.WebApp
        if (!wa) return

        const root = document.documentElement
        const apply = () => {
            const set = (name: string, v?: number) => {
                // No value yet (or a client older than Bot API 8.0): leave the
                // variable unset so the other sources can resolve it instead.
                if (typeof v !== 'number' || Number.isNaN(v)) return
                root.style.setProperty(name, `${Math.max(0, v)}px`)
            }
            set('--app-inset-bottom', wa.safeAreaInset?.bottom)
            set('--app-content-inset-bottom', wa.contentSafeAreaInset?.bottom)

            // Both top insets only need a floor in fullscreen: that is when the
            // webview extends under the status bar and Telegram's controls float
            // over the page. With Telegram's own header shown, both sit above the
            // webview and the reported values (usually 0) are already correct.
            const statusTop = wa.safeAreaInset?.top
            const contentTop = wa.contentSafeAreaInset?.top

            if (wa.isFullscreen) {
                root.style.setProperty(
                    '--app-inset-top',
                    `${Math.max(statusTop ?? 0, FULLSCREEN_STATUS_BAR_HEIGHT)}px`
                )
                root.style.setProperty(
                    '--app-content-inset-top',
                    `${Math.max(contentTop ?? 0, FULLSCREEN_CONTROLS_HEIGHT)}px`
                )
            } else {
                set('--app-inset-top', statusTop)
                set('--app-content-inset-top', contentTop)
            }
        }
        apply()
        wa.onEvent?.('safeAreaChanged', apply)
        wa.onEvent?.('contentSafeAreaChanged', apply)
        wa.onEvent?.('viewportChanged', apply)
        wa.onEvent?.('fullscreenChanged', apply)
        return () => {
            wa.offEvent?.('safeAreaChanged', apply)
            wa.offEvent?.('contentSafeAreaChanged', apply)
            wa.offEvent?.('viewportChanged', apply)
            wa.offEvent?.('fullscreenChanged', apply)
        }
    }, [])
}
