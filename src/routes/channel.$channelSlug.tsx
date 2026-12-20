import { createFileRoute, notFound } from '@tanstack/react-router'
import {
  getChannelFromSlug,
  getVideosByChannel,
} from '../data/channels'
import { validateVideoSearch } from '../data/videoSearchParams'
import { ChannelHeader } from '../components/ChannelHeader'
import { CatalogResults } from '../components/CatalogResults'

export const Route = createFileRoute('/channel/$channelSlug')({
  validateSearch: (input: Record<string, unknown>) =>
    validateVideoSearch({ ...input, channel: undefined, country: undefined }),
  loader: ({ params }) => {
    const channel = getChannelFromSlug(params.channelSlug)
    if (!channel) throw notFound()
    const list = getVideosByChannel(channel)
    return { channel, list }
  },
  component: ChannelPage,
})

function ChannelPage() {
  const { channel, list } = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <main className="ui-page" key={channel}>
      <ChannelHeader channel={channel} videos={list} />
      <CatalogResults channel={channel} search={search} navigate={navigate} />
    </main>
  )
}
