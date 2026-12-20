import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

export type Crumb = {
  label: string
  to?: string
  search?: Record<string, string | undefined>
}

type Props = {
  items: Crumb[]
  className?: string
}

export function Breadcrumbs({ items, className = '' }: Props) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={'mb-3 text-sm text-neutral-500 ' + className}
    >
      <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0">
        {items.map((item, i) => {
          const isLast = i === items.length - 1
          let node: ReactNode
          if (!isLast && item.to) {
            node = (
              <Link
                to={item.to}
                search={item.search}
                className="ui-link"
              >
                {item.label}
              </Link>
            )
          } else {
            node = (
              <span
                className={
                  isLast
                    ? 'font-medium text-neutral-800 dark:text-neutral-200'
                    : undefined
                }
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            )
          }
          return (
            <li key={i} className="flex items-center gap-1.5">
              {i > 0 && (
                <span className="text-neutral-400" aria-hidden>
                  /
                </span>
              )}
              {node}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
