import { Button } from '@chakra-ui/react'
import { HiOutlineTrash } from 'react-icons/hi'

type DeleteProductButtonProps = {
    onDelete: () => void
}

export default function DeleteProductButton({
    onDelete,
}: DeleteProductButtonProps) {
    return (
        <Button
            pos="absolute"
            // Absolute positioning resolves against the parent's *padding box*,
            // which includes the padding itself — so `right: 0` would sit flush
            // against the card edge. 6px matches the column's py, so the gap
            // above the button and the gap beside it are the same.
            right="6px"
            rounded="full"
            h="30px"
            w="30px"
            maxW="30px"
            bg="back"
            color="text"
            onClick={onDelete}
            _hover={{ bg: 'red.100' }}
        >
            <HiOutlineTrash />
        </Button>
    )
}
