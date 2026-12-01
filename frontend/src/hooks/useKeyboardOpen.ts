import { useEffect, useRef, useState } from 'react'

// A keyboard eats at least this much of the viewport. Comfortably above the
// address-bar collapse on scroll (~60–100px), which must not count as a keyboard.
const KEYBOARD_MIN_HEIGHT = 150

/**
 * True while the on-screen keyboard is open.
 *
 * Measured against the tallest `visualViewport` height seen so far rather than
 * `window.innerHeight`: on Android the layout viewport is often resized along
 * with the visual one, so `innerHeight - visualViewport.height` stays ~0 and the
 * keyboard goes undetected. The running maximum works either way.
 *
 * Returns false where `visualViewport` is unavailable — better to leave the UI
 * as-is than to hide chrome on a guess.
 */
export function useKeyboardOpen() {
    const [isOpen, setIsOpen] = useState(false)
    const tallestSeen = useRef(0)

    useEffect(() => {
        const viewport = window.visualViewport
        if (!viewport) return

        const check = () => {
            const height = viewport.height
            if (height > tallestSeen.current) tallestSeen.current = height
            setIsOpen(tallestSeen.current - height > KEYBOARD_MIN_HEIGHT)
        }

        check()
        viewport.addEventListener('resize', check)
        // Some browsers only offset the visual viewport on focus, without a resize.
        viewport.addEventListener('scroll', check)

        return () => {
            viewport.removeEventListener('resize', check)
            viewport.removeEventListener('scroll', check)
        }
    }, [])

    return isOpen
}
