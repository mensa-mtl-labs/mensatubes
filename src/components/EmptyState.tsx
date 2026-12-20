import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

type Action =
  | {
      kind: 'link'
      label: string
      to: string
      search?: Record<string, string | undefined>
    }
  | {
      kind: 'button'
      label: string
      onClick: () => void
    }

type Props = {
  title: string
  description?: string
  actions?: Action[]
  children?: ReactNode
}

export function EmptyState({ title, description, actions = [], children }: Props) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <p className="m-0 text-base font-medium text-neutral-800 dark:text-neutral-100">
        {title}
      </p>
      {description && (
        <p className="ui-muted mt-2 max-w-md">{description}</p>
      )}
      {children}
      {actions.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {actions.map((action) =>
            action.kind === 'link' ? (
              <Link
                key={action.label}
                to={action.to}
                search={action.search}
                className="ui-btn-secondary"
              >
                {action.label}
              </Link>
            ) : (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className="ui-btn-primary"
              >
                {action.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  )
}
