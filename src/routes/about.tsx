import { createFileRoute } from '@tanstack/react-router'
import { siteDescription, siteTitle } from '../config/site'
import { useI18n } from '../i18n/I18nProvider'

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: `About · ${siteTitle}` },
      { name: 'description', content: siteDescription },
    ],
  }),
  component: About,
})

function About() {
  const { t } = useI18n()

  return (
    <main className="ui-page">
      <div className="ui-container-md">
        <p className="ui-muted m-0 mb-2 text-xs font-semibold uppercase tracking-wide">
          {t('membersArea')}
        </p>
        <h1 className="ui-heading">{t('appName')}</h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
          {t('membersAreaHint')}
        </p>
        <p className="ui-muted mt-4 max-w-3xl">{t('hostedElsewhere')}</p>
      </div>
    </main>
  )
}
