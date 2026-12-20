import { useI18n } from '../i18n/I18nProvider'

export default function Footer() {
  const year = new Date().getFullYear()
  const { t } = useI18n()

  return (
    <footer className="mt-12 border-t border-neutral-200 bg-white py-8 dark:border-neutral-800 dark:bg-neutral-950">
      <div className="ui-container flex flex-col items-center gap-3 text-center sm:items-start sm:text-left">
        <div className="flex w-full flex-col items-center justify-between gap-2 sm:flex-row">
          <p className="ui-muted m-0">
            &copy; {year} {t('appName')}
          </p>
          <p className="ui-muted m-0">{t('footerIndex')}</p>
        </div>
        <p className="m-0 max-w-2xl text-xs leading-relaxed text-neutral-400 dark:text-neutral-500">
          {t('hostedElsewhere')}
        </p>
      </div>
    </footer>
  )
}
