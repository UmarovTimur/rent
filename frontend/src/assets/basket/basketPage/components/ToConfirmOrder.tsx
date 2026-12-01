import { Button } from '@chakra-ui/react'
import { useBasketContext } from '@/contexts/BasketContext'
import { useUserContext } from '@/contexts/UserContext'
import { formatPriceK } from '@/utils/price'
import { useTranslation } from '@/i18n/LanguageContext'
import { useState } from 'react'
import ExpiredRentalDialog from '@/assets/basket/components/ExpiredRentalDialog'

type ToConfirmOrderProps = {
    openConfirmPage: () => void
}

export default function ToConfirmOrder({
    openConfirmPage,
}: ToConfirmOrderProps) {
    const { basket, hasExpiredRental } = useBasketContext()
    const { user } = useUserContext()
    const { t } = useTranslation()
    const [expiredAlertOpen, setExpiredAlertOpen] = useState(false)

    if (user?.is_banned) {
        return (
            <Button
                w="full"
                bg="red.600"
                h="48px"
                p="0"
                fontSize="md"
                fontWeight="700"
                rounded="full"
                color="white"
                disabled
                _disabled={{ opacity: 1, cursor: 'not-allowed' }}
            >
                {t('userBanned')}
            </Button>
        )
    }

    return (
        <>
        <Button
            w="full"
            bg="accent"
            h="48px"
            p="0"
            fontSize="md"
            fontWeight="700"
            rounded="full"
            color="text"
            onClick={() => {
                // Explain rather than fail: the backend refuses a rental that
                // already started, and a silent error at submit time is worse
                // than a dialog here.
                if (hasExpiredRental) {
                    setExpiredAlertOpen(true)
                    return
                }
                openConfirmPage()
            }}
        >
            {t('checkout')} - {formatPriceK(basket?.total_price)}
        </Button>

        <ExpiredRentalDialog
            isOpen={expiredAlertOpen}
            onClose={() => setExpiredAlertOpen(false)}
        />
        </>
    )
}
