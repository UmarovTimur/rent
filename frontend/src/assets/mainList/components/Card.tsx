import React, { useCallback, useState } from 'react'
import { Text, Flex, Button, Image, Heading, Mark, Box } from '@chakra-ui/react'
import { Product } from '@/types/Products.ts'
import { formatPriceK } from '@/utils/price'
import { productImageSrc } from '@/utils/media'
import { useTranslation } from '@/i18n/LanguageContext'

type CardProps = {
    product: Product
    onClick?: React.MouseEventHandler
    unavailable?: boolean
}

export default function Card({ product, onClick, unavailable = false }: CardProps) {
    const [hoverIdx, setHoverIdx] = useState(0)
    const { t } = useTranslation()

    const allImages: string[] = [
        ...(product.image_url ? [productImageSrc(product.image_url)] : []),
        ...(product.image_urls ?? []).map(productImageSrc),
    ]
    if (allImages.length === 0) allImages.push('shava.png')

    const imgSrc = allImages[hoverIdx]
    const imgCount = allImages.length

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (imgCount <= 1) return
        const rect = e.currentTarget.getBoundingClientRect()
        const idx = Math.min(
            imgCount - 1,
            Math.floor(((e.clientX - rect.left) / rect.width) * imgCount)
        )
        setHoverIdx(idx)
    }, [imgCount])

    const handleMouseLeave = useCallback(() => setHoverIdx(0), [])

    return (
        <Button
            borderWidth="1px"
            borderColor="gray"
            rounded="26px"
            overflow="hidden"
            bg="card"
            w="full"
            h="auto"
            justifyContent="flex-start"
            alignItems="stretch"
            flexDirection="column"
            p="0"
            gap="0"
            zIndex="0"
            onClick={onClick}
            opacity={unavailable ? 0.55 : 1}
            filter={unavailable ? 'grayscale(0.6)' : 'none'}
            transition="opacity 0.2s ease, filter 0.2s ease"
        >
            {/* Image with hover-zone effect */}
            <Box
                position="relative"
                flexShrink={0}
                h="auto"
                w="full"
                aspectRatio="2/3"
                overflow="hidden"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
            >
                <Image
                    src={imgSrc}
                    h="full"
                    w="full"
                    alt={product.name}
                    objectFit="cover"
                    display="block"
                    style={{ transition: 'opacity 0.15s ease' }}
                />

                {unavailable && (
                    <Flex
                        position="absolute"
                        top="8px"
                        left="8px"
                        bg="blackAlpha.700"
                        color="white"
                        px="10px"
                        h="24px"
                        alignItems="center"
                        rounded="full"
                        fontSize="2xs"
                        fontWeight="700"
                        pointerEvents="none"
                    >
                        {t('unavailable')}
                    </Flex>
                )}

                {/* Hover zone indicators (thin dots at bottom) */}
                {imgCount > 1 && (
                    <Flex
                        position="absolute"
                        bottom="5px"
                        left="0"
                        right="0"
                        justify="center"
                        gap="3px"
                        pointerEvents="none"
                    >
                        {allImages.map((_, i) => (
                            <Box
                                key={i}
                                h="3px"
                                rounded="full"
                                bg={i === hoverIdx ? 'white' : 'rgba(255,255,255,0.4)'}
                                style={{
                                    width: i === hoverIdx ? '14px' : '4px',
                                    transition: 'all 0.15s ease',
                                }}
                            />
                        ))}
                    </Flex>
                )}
            </Box>

            {/* Content */}
            <Flex
                flexDirection="column"
                flex={1}
                height="auto"
                width="full"
                pb={{ base: '8px', md: '12px' }}
                pt={{ base: '8px', md: '12px' }}
                px={{ base: '10px', md: '14px' }}
                justifyContent="space-between"
                gap={{ base: '4px', md: '8px' }}
            >
                <Heading
                    color="text"
                    textAlign="left"
                    w="full"
                    size={{ base: 'xs', md: 'lg' }}
                    fontWeight="700"
                    textWrap="wrap"
                    whiteSpace="pre-line"
                    lineClamp={2}
                >
                    {product.name}
                </Heading>

                <Text
                    color="text"
                    fontWeight="400"
                    opacity="50%"
                    lineClamp="2"
                    textAlign="left"
                    w="full"
                    lineHeight="15px"
                    fontSize="2xs"
                    mb="4px"
                    display={{ base: 'none', md: 'block' }}
                >
                    {product.description}
                </Text>

                <Flex
                    flexWrap="wrap"
                    gap={{ base: '6px', md: '10px' }}
                    justifyContent="space-between"
                    alignItems="center"
                    w="full"
                >
                    <Flex
                        h="hb"
                        bg="gray"
                        color="text"
                        alignItems="center"
                        justifyContent="center"
                        px={{ base: '10px', md: '16px' }}
                        rounded="full"
                        fontSize={{ base: '2xs', md: 's' }}
                        fontWeight="500"
                    >
                        <Mark color="accent">{formatPriceK(product.display_price ?? product.price)}&nbsp;</Mark>{t('perDay')}
                    </Flex>

                    <Flex
                        h="hb"
                        bg="accent"
                        color="text"
                        alignItems="center"
                        justifyContent="center"
                        px={{ base: '14px', md: '20px' }}
                        rounded="full"
                        fontWeight="600"
                        fontSize="xl"
                    >
                        +
                    </Flex>
                </Flex>
            </Flex>
        </Button>
    )
}
