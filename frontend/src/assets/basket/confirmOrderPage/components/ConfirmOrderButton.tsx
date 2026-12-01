import { Button } from '@chakra-ui/react'
import { useDrawer } from '@/contexts/DrawerContext.tsx'
import { useBasketContext } from '@/contexts/BasketContext.tsx'
import { useOrder } from '@/contexts/OrderContext'
import { useEffect, useState } from 'react'
import { useUserContext } from '@/contexts/UserContext.tsx'
import { formatPriceK } from '@/utils/price'
import { useTranslation } from '@/i18n/LanguageContext'
import ExpiredRentalDialog from '@/assets/basket/components/ExpiredRentalDialog'

export default function ConfirmOrderButton() {
    const { basket, refreshBasket, hasExpiredRental } = useBasketContext()
    const { onClose } = useDrawer()
    const { submitOrder, isSuccess, resetForm } = useOrder()
    const { user, refreshOrderHistory } = useUserContext()
    const { t } = useTranslation()
    const [expiredAlertOpen, setExpiredAlertOpen] = useState(false)

    // Успешное оформление: закрываем корзину, дальше клиенту показывается
    // OrderSuccessDialog (глобальный попап с напоминанием отправить чек в бот).
    useEffect(() => {
        if (isSuccess) {
            resetForm()
            onClose()
        }
    }, [isSuccess, resetForm, onClose])

    const handleSubmit = async () => {
        if (!basket) return
        // Dates can lapse while the form is being filled in, so this is checked
        // here too and not only on the way into this page.
        if (hasExpiredRental) {
            setExpiredAlertOpen(true)
            return
        }
        await submitOrder(basket)
        await refreshBasket()
        await refreshOrderHistory()
    }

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
                onClick={handleSubmit}
            >
                {t('order')} - {formatPriceK(basket?.total_price)}
            </Button>

            <ExpiredRentalDialog
                isOpen={expiredAlertOpen}
                onClose={() => setExpiredAlertOpen(false)}
            />
        </>
    )
}
