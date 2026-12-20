import { useState } from 'react'
import { getChannelLogo } from '../data/channels'

type Props = {
  channel: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClass = {
  sm: 'h-6 w-6 text-[10px]',
  md: 'h-9 w-9 text-sm',
  lg: 'h-16 w-16 text-2xl',
}

/** Channel avatar: official YouTube logo, otherwise initial letter. */
export function ChannelAvatar({
  channel,
  size = 'md',
  className = '',
}: Props) {
  const logo = getChannelLogo(channel)
  const [failed, setFailed] = useState(false)
  const box = sizeClass[size]

  if (logo && !failed) {
    return (
      <img
        src={logo}
        alt=""
        className={`${box} flex-shrink-0 rounded-full object-cover bg-surface-muted ${className}`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    )
  }

  return (
    <span
      className={`ui-avatar-brand ${box} ${className}`}
      aria-hidden
    >
      {channel.charAt(0).toUpperCase()}
    </span>
  )
}
