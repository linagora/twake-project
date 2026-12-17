import { Button, Typography } from '@linagora/twake-mui'
import type { ComponentProps, ReactElement } from 'react'

import { ApiError } from '@/application/boards'
import { DockedComposer, useDocked } from '@/ds/DockedComposer'
import { RichTextEditor } from '@/ds/RichText'
import type { Person } from '@/domain/board'
import { PersonAvatar } from '@/ui/boards/PersonAvatar'
import { useI18n } from '@/ui/i18n/useI18n'

type Tools = Pick<
  ComponentProps<typeof RichTextEditor>,
  'labels' | 'minHeight' | 'mentions' | 'linkPicker' | 'emoji' | 'suggestions'
>

/** The box that writes a new comment: docked as a chat's on a phone. */
export function CommentComposer({
  me,
  tools,
  draft,
  composing,
  onCompose,
  onChange,
  sendable,
  onSend,
  error
}: {
  me: Person
  tools: Tools
  /** Counts the comments sent, to start each next one empty. */
  draft: number
  composing: boolean
  onCompose: () => void
  onChange: (body: string) => void
  sendable: boolean
  onSend: () => void
  error: Error | null
}): ReactElement {
  const { t } = useI18n()
  const docked = useDocked()
  return (
    <DockedComposer
      label={t('task.comment')}
      placeholder={t('editor.commentDockPlaceholder')}
      open={composing}
      onOpen={onCompose}
      avatar={
        <PersonAvatar
          email={me.email}
          name={me.name}
          avatar={me.avatar}
          size={32}
        />
      }
      send={{ label: t('task.send'), disabled: !sendable, onSend }}
    >
      <form
        className={docked ? undefined : 'u-mt-1'}
        onSubmit={event => {
          event.preventDefault()
          onSend()
        }}
      >
        <RichTextEditor
          key={draft}
          label={t('task.comment')}
          initial=""
          placeholder={t('editor.commentPlaceholder')}
          onChange={onChange}
          onSubmit={onSend}
          focusOnOpen={draft > 0 || composing}
          {...tools}
          chat={docked}
          footer={
            !docked && (
              <>
                <Typography
                  variant="caption"
                  color="textSecondary"
                  className="u-mr-auto u-ml-half"
                >
                  {t('editor.sendHint')}
                </Typography>
                <Button type="submit" size="small" disabled={!sendable}>
                  {t('task.send')}
                </Button>
              </>
            )
          }
        />
        {error && (
          <Typography role="alert" variant="caption">
            {error instanceof ApiError && error.code === 'too_many_mentions'
              ? t('task.tooManyMentions')
              : t('task.commentFailed')}
          </Typography>
        )}
      </form>
    </DockedComposer>
  )
}
