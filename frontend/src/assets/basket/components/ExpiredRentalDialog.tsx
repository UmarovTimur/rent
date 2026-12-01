import { Dialog, Text, Button } from '@chakra-ui/react'
import { useTranslation } from '@/i18n/LanguageContext'

/**
 * Explains why checkout won't proceed: the basket's rental window has aged into
 * the past and the backend will refuse the order.
 *
 * An alert, not a confirmation — there is nothing here for the user to agree
 * to, so it carries a single dismiss button rather than ConfirmationDialog's
 * cancel/confirm pair.
 */
export default function ExpiredRentalDialog({
    isOpen,
    onClose,
}: {
    isOpen: boolean
    onClose: () => void
}) {
    const { t } = useTranslation()

    return (
        <Dialog.Root open={isOpen} onOpenChange={onClose} placement="center">
            <Dialog.Backdrop bg="back/90" backdropFilter="blur(8px)" />
            <Dialog.Positioner>
                <Dialog.Content bg="card" p="gap" rounded="42px" gap="0" w="90%">
                    <Dialog.Header p="0" pt="gap">
                        <Dialog.Title
                            textAlign="center"
                            fontSize="xl"
                            fontWeight="700"
                            w="full"
                        >
                            {t('rentalDatesExpired')}
                        </Dialog.Title>
                    </Dialog.Header>

                    <Dialog.Body px="0" py="gap">
                        <Text fontSize="md" textAlign="center">
                            {t('rentalDatesExpiredBody')}
                        </Text>
                    </Dialog.Body>

                    <Dialog.Footer p="0">
                        <Button
                            w="full"
                            onClick={onClose}
                            bg="accent"
                            h="48px"
                            rounded="full"
                            color="text"
                            fontWeight="700"
                            fontSize="md"
                        >
                            {t('gotIt')}
                        </Button>
                    </Dialog.Footer>
                </Dialog.Content>
            </Dialog.Positioner>
        </Dialog.Root>
    )
}
