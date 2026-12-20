import { Link } from '@tanstack/react-router'
import { useI18n } from '../i18n/I18nProvider'
import { channelSlug } from '../data/channelSlug'

type Props = {
  tagId: string
  className?: string
  channel?: string
}

/**
 * Stay in the current channel when browsing its topics.
 * Displays the localized tag label — never the English id in the search bar.
 */
export function TagLink({ tagId, className, channel }: Props) {
  const { tTag } = useI18n()
  const style = className ??
    'rounded-full border border-neutral-200 bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-neutral-700 no-underline transition hover:bg-surface-hover dark:border-neutral-700 dark:text-neutral-200'
  if (channel) {
    return (
      <Link to="/channel/$channelSlug" params={{ channelSlug: channelSlug(channel) }}
        search={prev => ({ ...prev, tag: tagId })} className={style}>
        {tTag(tagId)}
      </Link>
    )
  }
  return (
    <Link
      to="/results"
      search={{ tag: tagId }}
      className={style}
    >
      {tTag(tagId)}
    </Link>
  )
}
