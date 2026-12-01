import { Heading, Flex, Float } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import ToConfirmOrder from './components/ToConfirmOrder'
import BasketCard from './components/BasketCard'
import { useBasketContext } from '@/contexts/BasketContext'
import { SheetHeader, SheetBody, SheetFooter } from '@/components/ui/sheet'
import { NAV_SPACE, insetBottom } from '@/utils/insets'
import { useKeyboardOpen } from '@/hooks/useKeyboardOpen'
import { useTranslation } from '@/i18n/LanguageContext'
import type { Lang } from '@/i18n/translations'

const MotionHeader = motion(SheetHeader)
const MotionBody = motion(SheetBody)
const MotionFooter = motion(SheetFooter)

const getItemCountText = (count: number, lang: Lang) => {
    if (lang === 'uz') return 'dona'

    const lastDigit = count % 10
    const lastTwoDigits = count % 100

    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'товаров'
    switch (lastDigit) {
        case 1:
            return 'товар'
        case 2:
        case 3:
        case 4:
            return 'товара'
        default:
            return 'товаров'
    }
}

export const BasketPage = {
    Header: () => {
        const { basketProducts } = useBasketContext()
        const { t, lang } = useTranslation()
        const itemCount = basketProducts.reduce(
            (sum, product) => sum + (product.quantity || 0),
            0
        )
        return (
            <MotionHeader
                pt="8px"
                pb="20px"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
            >
                {/* No close button: this is a tab now, and the bottom nav is
                    what navigates away from it. */}
                <Heading
                    size="2xl"
                    fontWeight="800"
                    textAlign="center"
                    w="full"
                    position="relative"
                >
                    {t('cart')}
                    {/* An empty basket says so in the middle of the screen
                        instead of as "0 товаров" tucked beside the title. */}
                    {itemCount > 0 && (
                        <Float
                            placement="middle-end"
                            opacity="0.5"
                            fontWeight="500"
                            fontSize="xs"
                            offsetX="6"
                        >
                            {itemCount} {getItemCountText(itemCount, lang)}
                        </Float>
                    )}
                </Heading>
            </MotionHeader>
        )
    },

    Body: () => {
        const { basketProducts } = useBasketContext()
        const { t } = useTranslation()

        return (
            <MotionBody
                px="12px"
                pt="0"
                // Room for the fixed footer that floats over the bottom of the list.
                pb="80px"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                {/* minH rather than a percentage height: the tab sizes to its
                    content now, so a percentage would resolve against nothing. */}
                {basketProducts.length === 0 ? (
                    <Flex minH="50vh" align="center" justify="center" px="24px">
                        <Heading
                            size="2xl"
                            fontWeight="700"
                            textAlign="center"
                            opacity={0.45}
                        >
                            {t('cartEmpty')}
                        </Heading>
                    </Flex>
                ) : (
                    <Flex direction="column" gap="gap">
                        {basketProducts.map((product) => (
                            <BasketCard
                                key={`${product.basket_item_id}`}
                                price={product}
                            />
                        ))}
                    </Flex>
                )}
            </MotionBody>
        )
    },

    Footer: ({ openConfirm }: { openConfirm: () => void }) => {
        const { basketProducts } = useBasketContext()
        const keyboardOpen = useKeyboardOpen()

        // Nothing to check out — offering the button under an "empty basket"
        // message would contradict it.
        if (basketProducts.length === 0) return null

        return (
            <MotionFooter
                // Pinned above the nav bar rather than sitting after the last
                // card: the tab is content-height now, so in flow it rides up
                // against the list. Drops to the screen edge when the keyboard
                // hides the nav bar.
                position="fixed"
                left="0"
                right="0"
                bottom={keyboardOpen ? insetBottom('12px') : NAV_SPACE}
                maxW="1320px"
                mx="auto"
                bg="back"
                zIndex="15"
                p="12px"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
            >
                <ToConfirmOrder openConfirmPage={openConfirm} />
            </MotionFooter>
        )
    },
}
