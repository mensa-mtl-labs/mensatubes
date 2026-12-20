import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import atlas from 'world-atlas/countries-110m.json'
import type { Region } from '../data/world'

// Natural Earth 1:110m. Project once, then zoom by changing the SVG viewBox.
const topology = atlas as unknown as Topology<{ countries: GeometryCollection }>
const projection = geoNaturalEarth1().fitWidth(960, { type: 'Sphere' })
const path = geoPath(projection)
const lines = path(geoGraticule10()) ?? ''
const countries = feature(topology, topology.objects.countries).features
  .filter(country => country.id !== '010')
  .map(country => ({ id: String(country.id), d: path(country) ?? '' }))

const frames: Record<string, string> = {
  'world': '0 0 960 465',
  'europe': '369 26 244 137',
  'asia': '537 76 430 243',
  'americas': '-152 20 745 420',
}

type Props = {
  regions: Region[]
  continent: string
  selected?: Region
  label: (region: Region) => string
  onSelect: (region: Region) => void
}

export function WorldMap({ regions, continent, selected, label, onSelect }: Props) {
  const available = new Map(regions.filter(r => r.iso).map(r => [r.iso, r]))
  return (
    <svg viewBox={frames[continent]} className="world-map" aria-hidden="true">
      <path d={lines} className="world-lines" />
      {countries.map(({ id, d }, index) => {
        const region = available.get(id)
        return (
          <path
            key={index}
            d={d}
            className={!region ? 'world-land' : region === selected ? 'world-selected' : 'world-available'}
            onClick={region ? () => onSelect(region) : undefined}
          >
            {region && <title>{label(region)} · {region.videos.length}</title>}
          </path>
        )
      })}
    </svg>
  )
}
