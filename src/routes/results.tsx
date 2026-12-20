import { createFileRoute } from '@tanstack/react-router'
import { CatalogResults } from '../components/CatalogResults'
import { validateVideoSearch } from '../data/videoSearchParams'

export const Route = createFileRoute('/results')({
  validateSearch: validateVideoSearch,
  component: ResultsPage,
})

function ResultsPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <main className="ui-page">
      <CatalogResults search={search} navigate={navigate} />
    </main>
  )
}
