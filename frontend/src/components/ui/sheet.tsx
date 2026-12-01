import { Box, type BoxProps } from '@chakra-ui/react'
import { forwardRef } from 'react'

/**
 * Standalone equivalents of Chakra's `Drawer.Header` / `Drawer.Body` /
 * `Drawer.Footer`.
 *
 * Those slots read the drawer's style context through a *strict* provider, so
 * rendering them outside a `<Drawer.Root>` throws rather than merely losing
 * styles. Basket and Profile are full tabs now, not drawers, so they use these
 * instead. The values below are copied from Chakra's own drawer slot recipe
 * (theme/recipes/drawer.js) to keep the layout pixel-identical to before.
 */

export const SheetHeader = forwardRef<HTMLDivElement, BoxProps>(
    function SheetHeader(props, ref) {
        return (
            <Box
                ref={ref}
                display="flex"
                alignItems="center"
                gap="2"
                flex="0"
                px="6"
                pt="6"
                pb="4"
                {...props}
            />
        )
    }
)

export const SheetBody = forwardRef<HTMLDivElement, BoxProps>(
    function SheetBody(props, ref) {
        return (
            <Box ref={ref} px="6" py="2" flex="1" overflow="auto" {...props} />
        )
    }
)

export const SheetFooter = forwardRef<HTMLDivElement, BoxProps>(
    function SheetFooter(props, ref) {
        return (
            <Box
                ref={ref}
                display="flex"
                alignItems="center"
                justifyContent="flex-end"
                gap="3"
                px="6"
                pt="2"
                pb="4"
                {...props}
            />
        )
    }
)
