import { useEffect, useRef } from 'react'

/**
 * Turns Telegram's back control into "close this overlay" while it is open.
 *
 * Inert while the Mini App runs fullscreen, which is how it currently launches:
 * there is no header for Telegram to draw the arrow in, so the client accepts
 * `web_app_setup_back_button` and ignores it — verified on Telegram Android 9.6
 * by reading the SDK's own outgoing event log, alongside `web_app_exit_fullscreen`
 * being ignored the same way. `isVisible` reads true regardless; the SDK sets it
 * optimistically, so it proves nothing.
 *
 * Kept because it is correct and costs nothing: the moment the app stops
 * launching fullscreen, Close becomes a back arrow and the system back gesture
 * routes here, with no further changes.
 *
 * Call from a component that exists only while the overlay is open.
 */
export function useCloseOnBack(onClose: () => void) {
    // Held in a ref so a fresh inline callback each render doesn't re-run the
    // effect and churn the button's visibility.
    const onCloseRef = useRef(onClose)
    onCloseRef.current = onClose

    useEffect(() => {
        const webApp = window.Telegram?.WebApp
        const handleBack = () => onCloseRef.current()

        webApp?.BackButton?.show?.()
        webApp?.onEvent?.('backButtonClicked', handleBack)

        return () => {
            webApp?.offEvent?.('backButtonClicked', handleBack)
            webApp?.BackButton?.hide?.()
        }
    }, [])
}
