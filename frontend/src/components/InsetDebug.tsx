import { useEffect, useState } from 'react'
import { Box } from '@chakra-ui/react'
import { insetTop } from '@/utils/insets'

/**
 * Diagnostic readout for safe-area insets. Renders only when the Mini App is
 * opened with `?insets=1`, so it costs nothing in normal use.
 *
 * Insets are painful to debug remotely: they depend on the device, the Telegram
 * client version, and whether the app is fullscreen — none of which reproduce on
 * a desktop. This shows what each source actually reports, so a screenshot
 * answers the question directly.
 */
export default function InsetDebug() {
    const [rows, setRows] = useState<[string, string][]>([])

    const enabled =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('insets') === '1'

    useEffect(() => {
        if (!enabled) return

        const read = () => {
            const wa = window.Telegram?.WebApp
            const cs = getComputedStyle(document.documentElement)
            const probe = (expr: string) => {
                // Resolve a CSS expression by applying it and reading it back.
                const el = document.createElement('div')
                el.style.position = 'absolute'
                el.style.visibility = 'hidden'
                el.style.paddingTop = expr
                document.body.appendChild(el)
                const value = getComputedStyle(el).paddingTop
                el.remove()
                return value
            }

            setRows([
                ['tg version', String(wa?.version ?? '—')],
                ['tg platform', String(wa?.platform ?? '—')],
                ['BackButton есть', String(Boolean(wa?.BackButton))],
                ['WebviewProxy есть', String(Boolean(
                    (window as unknown as { TelegramWebviewProxy?: unknown }).TelegramWebviewProxy
                ))],
                ['в iframe', String(window.parent !== window)],
                ['BackButton.isVisible', String(wa?.BackButton?.isVisible ?? '—')],
                ['isFullscreen', String(wa?.isFullscreen ?? '—')],
                ['JS safeArea.top', String(wa?.safeAreaInset?.top ?? '—')],
                ['JS contentSafe.top', String(wa?.contentSafeAreaInset?.top ?? '—')],
                ['--app-inset-top', cs.getPropertyValue('--app-inset-top').trim() || '—'],
                ['--app-content-inset-top', cs.getPropertyValue('--app-content-inset-top').trim() || '—'],
                ['--tg-safe-area-inset-top', cs.getPropertyValue('--tg-safe-area-inset-top').trim() || '—'],
                ['--tg-content-safe-top', cs.getPropertyValue('--tg-content-safe-area-inset-top').trim() || '—'],
                ['env(safe-area-inset-top)', probe('env(safe-area-inset-top, 0px)')],
                ['resolved insetTop()', probe(insetTop())],
                ['innerHeight', String(window.innerHeight)],
                ['hash есть', String(Boolean(window.location.hash))],
                ['tgWebAppVersion в hash', String(
                    /tgWebAppVersion=([0-9.]+)/.exec(window.location.hash)?.[1] ?? '— НЕТ —'
                )],
            ])
        }

        read()
        const wa = window.Telegram?.WebApp
        wa?.onEvent?.('safeAreaChanged', read)
        wa?.onEvent?.('contentSafeAreaChanged', read)
        wa?.onEvent?.('viewportChanged', read)
        const timer = window.setInterval(read, 1000)
        return () => {
            window.clearInterval(timer)
            wa?.offEvent?.('safeAreaChanged', read)
            wa?.offEvent?.('contentSafeAreaChanged', read)
            wa?.offEvent?.('viewportChanged', read)
        }
    }, [enabled])

    if (!enabled) return null

    return (
        <Box
            position="fixed"
            // A hard number on purpose: the insets are the thing being measured
            // here, so positioning by them would be circular. 110px clears the
            // status bar and Telegram's floating buttons with room to spare.
            top="110px"
            left="0"
            right="0"
            zIndex="9999"
            bg="rgba(0,0,0,0.85)"
            color="#0f0"
            fontFamily="monospace"
            fontSize="10px"
            p="6px 8px"
            pointerEvents="none"
        >
            {rows.map(([label, value]) => (
                <Box key={label}>
                    {label}: {value}
                </Box>
            ))}
        </Box>
    )
}
