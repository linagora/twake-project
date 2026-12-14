import { useState, type ReactElement } from 'react'

import { AddReactionIcon } from '@/ds/AddReactionIcon'
import { AvatarButton } from '@/ds/AvatarButton'
import { EmojiPicker } from '@/ds/EmojiPicker'
import { Icon } from '@/ds/Icon'
import { BOARD_ICONS } from '@/ui/boards/emojis'
import { useEmojiInput } from '@/ui/boards/useEmojiInput'
import { useI18n } from '@/ui/i18n/useI18n'

/** The button of the new and edit board dialogs that picks the board's emoji. */
export function BoardIconButton({
  icon,
  onPick
}: {
  icon: string | null
  onPick: (icon: string | null) => void
}): ReactElement {
  const { t } = useI18n()
  const { emoji } = useEmojiInput(BOARD_ICONS)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  return (
    <>
      <AvatarButton
        label={icon ? t('newBoard.changeIcon', { icon }) : t('newBoard.icon')}
        onClick={event => {
          setAnchor(event.currentTarget)
        }}
      >
        {icon ?? <Icon icon={AddReactionIcon} size={28} />}
      </AvatarButton>
      <EmojiPicker
        anchor={anchor}
        options={emoji}
        onPick={picked => {
          onPick(picked.unicode)
        }}
        remove={
          icon
            ? {
                label: t('manage.removeIcon'),
                onClick: () => {
                  onPick(null)
                }
              }
            : undefined
        }
        onClose={() => {
          setAnchor(null)
        }}
      />
    </>
  )
}
