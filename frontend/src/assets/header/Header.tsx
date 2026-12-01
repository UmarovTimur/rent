import {
    Flex,
    Heading,
    Box,
    Text,
    Input,
    Alert,
} from '@chakra-ui/react'
// import Bonuses from './components/Bonuses.tsx'
import PromoGroup from './components/promoList/PromoGroup.tsx'
import CategoriesGroup from './components/categoriesNavigation/CategoriesGroup.tsx'
import { useTripDates } from '@/contexts/TripDatesContext'
import { addDaysToInputDate, formatInputDate } from '@/utils/rental'
import { useTranslation } from '@/i18n/LanguageContext'

type HeaderProps = {
    categories: string[]
    activeCategory: string
    setActiveCategory: (category: string) => void
    searchQuery: string
    setSearchQuery: (value: string) => void
}

type DatePickerFieldProps = {
    value: string
    onChange: (value: string) => void
    min?: string
    confirmed: boolean
}

const DatePickerField = ({ value, onChange, min, confirmed }: DatePickerFieldProps) => {
    const { t } = useTranslation()
    // The date <input> sits transparently on top and is tapped directly (like the
    // time input) — iOS only opens the native date picker on a real tap on the
    // input, not on a programmatic open of a pointer-events:none element.
    const openPicker = (e: React.MouseEvent<HTMLInputElement>) => {
        const input = e.currentTarget
        try {
            if (typeof input.showPicker === 'function') {
                input.showPicker()
            }
        } catch {
            // showPicker may be blocked (older browsers) — the native tap on the
            // input already opens the picker on mobile, so this is best-effort.
        }
    }

    return (
        <Box position="relative" flex="1">
            <Flex
                bg={confirmed ? 'green.500/10' : 'red.500/10'}
                borderWidth="1.5px"
                borderColor={confirmed ? 'green.500/60' : 'red.500/50'}
                transition="background 0.2s, border-color 0.2s"
                rounded="full"
                h="40px"
                px="14px"
                alignItems="center"
            >
                <Text fontSize="sm">{formatInputDate(value)}</Text>
            </Flex>
            <Input
                type="date"
                lang="ru-RU"
                aria-label={t('rentalDate')}
                value={value}
                min={min}
                onChange={(e) => onChange(e.target.value)}
                onClick={openPicker}
                position="absolute"
                inset="0"
                opacity="0"
                cursor="pointer"
            />
        </Box>
    )
}

type TimeFieldProps = {
    value: string
    onChange: (value: string) => void
    min?: string
    confirmed: boolean
}

// Native <input type="time"> renders 12h/24h based on the browser/OS locale, not
// on device settings, and can't be reliably forced to 24h. So we overlay the
// native input transparently (for its picker UX) and show the value ourselves —
// the stored "HH:MM" is already 24h, so no am/pm can ever appear.
const TimeField = ({ value, onChange, min, confirmed }: TimeFieldProps) => {
    const { t } = useTranslation()
    const openPicker = (e: React.MouseEvent<HTMLInputElement>) => {
        const input = e.currentTarget
        try {
            if (typeof input.showPicker === 'function') {
                input.showPicker()
            }
        } catch {
            // best-effort — a native tap already opens the picker on mobile
        }
    }

    return (
        <Box position="relative" w={{ base: '140px' }}>
            <Flex
                bg={confirmed ? 'green.500/10' : 'red.500/10'}
                borderWidth="1.5px"
                borderColor={confirmed ? 'green.500/60' : 'red.500/50'}
                transition="background 0.2s, border-color 0.2s"
                rounded="full"
                h="40px"
                px="14px"
                alignItems="center"
            >
                <Text fontSize="sm">{value || '--:--'}</Text>
            </Flex>
            <Input
                type="time"
                lang="en-GB"
                aria-label={t('rentalTime')}
                step={60}
                value={value}
                min={min}
                onChange={(e) => onChange(e.target.value)}
                onClick={openPicker}
                position="absolute"
                inset="0"
                opacity="0"
                cursor="pointer"
            />
        </Box>
    )
}

export default function Header({
    categories,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
}: HeaderProps) {
    const { t } = useTranslation()
    const {
        startDate,
        endDate,
        startTime,
        endTime,
        setStartDate,
        setEndDate,
        setStartTime,
        setEndTime,
        startDateConfirmed,
        endDateConfirmed,
        startTimeConfirmed,
        endTimeConfirmed,
        confirmStartDate,
        confirmEndDate,
        confirmStartTime,
        confirmEndTime,
        validationError,
        minStartDate,
        minStartTime,
    } = useTripDates()

    return (
        <>
            {/* No sticky bar at all: nothing floats over the content. The top
                safe-area padding lives on the scrolling tab container in
                App.tsx, and the admin link moved to the Profile tab. */}
            <PromoGroup />

            <Box p="gap" pb="gap">
                <Flex direction="column" gap="10px">
                    <Box
                        bg="card"
                        borderWidth="1px"
                        borderColor="gray"
                        rounded="24px"
                        p="14px"
                    >
                        <Heading textAlign="center" size="md" mb="10px" color="text">
                            {t('rentalDatesTitle')}
                        </Heading>

                        <Flex gap="10px" direction="column">
                            <Flex gap="10px" direction={{ base: 'row' }}>
                                <DatePickerField
                                    value={startDate}
                                    min={minStartDate}
                                    confirmed={startDateConfirmed}
                                    onChange={(value) => {
                                        setStartDate(value)
                                        confirmStartDate()
                                        // Keep the end at least a day after the start,
                                        // and confirm it so a valid auto-filled end
                                        // date isn't flagged red.
                                        if (endDate <= value) {
                                            setEndDate(addDaysToInputDate(value, 1))
                                        }
                                        confirmEndDate()
                                    }}
                                />
                                <TimeField
                                    value={startTime}
                                    min={minStartTime}
                                    confirmed={startTimeConfirmed}
                                    onChange={(value) => {
                                        setStartTime(value)
                                        confirmStartTime()
                                    }}
                                />
                            </Flex>
                            <Flex gap="10px" direction={{ base: 'row' }} >
                                <DatePickerField
                                    value={endDate}
                                    min={startDate}
                                    confirmed={endDateConfirmed}
                                    onChange={(value) => {
                                        setEndDate(value < startDate ? startDate : value)
                                        confirmEndDate()
                                    }}
                                />
                                <TimeField
                                    value={endTime}
                                    min={startDate === endDate ? startTime : undefined}
                                    confirmed={endTimeConfirmed}
                                    onChange={(value) => {
                                        setEndTime(value)
                                        confirmEndTime()
                                    }}
                                />
                            </Flex>
                        </Flex>

                        <Text textAlign="center" mt="8px" fontSize="xs" opacity="0.7">
                            {t('rentalDatesHint')}
                        </Text>

                        {validationError && (
                            <Alert.Root status="error" mt="10px" rounded="16px">
                                <Alert.Indicator />
                                <Alert.Title fontSize="sm">
                                    {validationError}
                                </Alert.Title>
                            </Alert.Root>
                        )}
                    </Box>
                    <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t('searchPlaceholder')}
                        bg="card"
                        borderWidth="1px"
                        borderColor="gray"
                        rounded="full"
                        h="44px"
                        px="16px"
                    />

                </Flex>
            </Box >

            <Box display="none" position="sticky" top="64px" zIndex="2">
                <CategoriesGroup
                    categories={categories}
                    activeCategory={activeCategory}
                    setActiveCategory={setActiveCategory}
                />
            </Box>
        </>
    )
}
