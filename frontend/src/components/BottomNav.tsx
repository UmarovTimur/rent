import { Box, Flex, Text, Icon } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import {
    IoHome,
    IoHomeOutline,
    IoBagHandle,
    IoBagHandleOutline,
    IoPerson,
    IoPersonOutline,
} from 'react-icons/io5'
import { useBasketContext } from '@/contexts/BasketContext'
import { useTranslation } from '@/i18n/LanguageContext'
import { insetBottom, NAV_BAR_HEIGHT, NAV_BAR_GAP, NAV_BAR_SIDE_GAP } from '@/utils/insets'
import { useKeyboardOpen } from '@/hooks/useKeyboardOpen'

export type Tab = 'main' | 'basket' | 'profile'

const MotionBox = motion(Box)

const TABS: {
    id: Tab
    labelKey: 'navHome' | 'cart' | 'profileTitle'
    Idle: typeof IoHome
    Active: typeof IoHome
}[] = [
    { id: 'main', labelKey: 'navHome', Idle: IoHomeOutline, Active: IoHome },
    { id: 'basket', labelKey: 'cart', Idle: IoBagHandleOutline, Active: IoBagHandle },
    { id: 'profile', labelKey: 'profileTitle', Idle: IoPersonOutline, Active: IoPerson },
]

export default function BottomNav({
    tab,
    onChange,
}: {
    tab: Tab
    onChange: (next: Tab) => void
}) {
    const { t } = useTranslation()
    const { basketProducts } = useBasketContext()
    const keyboardOpen = useKeyboardOpen()

    const activeIndex = Math.max(
        0,
        TABS.findIndex((item) => item.id === tab)
    )

    // Same count the basket header shows, so the badge never disagrees with it.
    const itemCount = basketProducts.reduce(
        (sum, product) => sum + (product.quantity || 0),
        0
    )

    // The keyboard would otherwise push the bar up over the field being typed
    // into — and there is nowhere to navigate to mid-entry anyway.
    if (keyboardOpen) return null

    return (
        <Flex
            position="fixed"
            left={`${NAV_BAR_SIDE_GAP}px`}
            right={`${NAV_BAR_SIDE_GAP}px`}
            bottom={insetBottom(`${NAV_BAR_GAP}px`)}
            h={`${NAV_BAR_HEIGHT}px`}
            bg="card"
            rounded="full"
            shadow="0 6px 24px rgba(0,0,0,0.28)"
            zIndex="20"
            align="stretch"
            justify="space-around"
            mx="auto"
            maxW="460px"
            // `position: fixed` already establishes the containing block the
            // sliding pill positions against — no `relative` here, it would
            // override the `fixed` above and drop the bar back into the flow.
            overflow="hidden"
        >
            {/* One pill that slides between tabs, rather than one per tab that
                fades in and out. It is exactly a tab wide, so moving it by 100%
                of its own width per index lands it dead on the active tab —
                and a transform animates on the GPU without relayout. */}
            <Box position="absolute" inset="6px" pointerEvents="none">
                <MotionBox
                    position="absolute"
                    left="0"
                    top="0"
                    bottom="0"
                    w={`${100 / TABS.length}%`}
                    rounded="full"
                    bg="back"
                    animate={{ x: `${activeIndex * 100}%` }}
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
            </Box>

            {TABS.map(({ id, labelKey, Idle, Active }) => {
                const isActive = tab === id
                const Glyph = isActive ? Active : Idle
                const showBadge = id === 'basket' && itemCount > 0

                return (
                    <Flex
                        key={id}
                        as="button"
                        // @ts-expect-error Chakra forwards the DOM type attribute
                        type="button"
                        aria-label={t(labelKey)}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => onChange(id)}
                        flex="1"
                        direction="column"
                        align="center"
                        justify="center"
                        gap="2px"
                        position="relative"
                        bg="transparent"
                        color={isActive ? 'accent' : 'text'}
                        opacity={isActive ? 1 : 0.55}
                        transition="color 0.2s, opacity 0.2s"
                    >
                        <Box position="relative" zIndex={1} lineHeight="0">
                            <Icon boxSize="22px">
                                <Glyph />
                            </Icon>
                            {showBadge && (
                                <Flex
                                    position="absolute"
                                    top="-6px"
                                    right="-10px"
                                    minW="18px"
                                    h="18px"
                                    px="5px"
                                    rounded="full"
                                    bg="accent"
                                    color="token-black"
                                    align="center"
                                    justify="center"
                                    fontSize="10px"
                                    fontWeight="800"
                                >
                                    {itemCount > 99 ? '99+' : itemCount}
                                </Flex>
                            )}
                        </Box>

                        <Text
                            position="relative"
                            zIndex={1}
                            fontSize="11px"
                            fontWeight={isActive ? '700' : '500'}
                        >
                            {t(labelKey)}
                        </Text>
                    </Flex>
                )
            })}
        </Flex>
    )
}
