import { useEffect, useMemo } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import L from 'leaflet'
import { useStore } from '../store/useStore'
import { selectStations } from '../store/selectors'
import { STATUS_COLOR } from '../lib/format'
import { MOSCOW_CENTER } from '../lib/geo'
import type { FuelStatus } from '../types'
import { LocateFixed } from 'lucide-react'

/** Создаёт div-иконку пина по статусу выбранного топлива */
function pinIcon(status: FuelStatus, pulsing: boolean, selected: boolean): L.DivIcon {
  const color = STATUS_COLOR[status]
  const ring = pulsing
    ? `<span class="fuel-pin-ring" style="background:${color};opacity:.5" ></span>`
    : ''
  const scale = selected ? 'scale(1.25)' : 'scale(1)'
  return L.divIcon({
    className: `fuel-pin status-${status}`,
    html: `
      <div style="position:relative;transform:${scale};transition:transform .15s;${
        pulsing ? 'animation: trPulse 1.4s ease-out infinite;' : ''
      }">
        ${ring}
        <div class="fuel-pin-dot" style="background:${color}">
          <span>${status === 'out' ? '×' : status === 'low' ? '!' : '✓'}</span>
        </div>
      </div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -26],
  })
}

/** Иконка позиции пользователя */
function userIcon(): L.DivIcon {
  return L.divIcon({
    className: 'fuel-pin',
    html: `<div style="position:relative">
      <div style="position:absolute;left:-13px;top:-13px;width:26px;height:26px;border-radius:9999px;background:rgba(59,130,246,.25);animation:trPulse 2s ease-out infinite"></div>
      <div style="position:absolute;left:-7px;top:-7px;width:14px;height:14px;border-radius:9999px;background:#3b82f6;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>
    </div>`,
    iconSize: [0, 0],
  })
}

function clusterIcon(cluster: { getChildCount: () => number }) {
  return L.divIcon({
    html: `<div class="cluster-bubble">${cluster.getChildCount()}</div>`,
    className: 'marker-cluster-custom',
    iconSize: L.point(38, 38, true),
  })
}

/** Реакция карты на выбор станции / смену геопозиции */
function MapController() {
  const map = useMap()
  const selectedStationId = useStore((s) => s.selectedStationId)
  const stations = useStore((s) => s.stations)
  const userLocation = useStore((s) => s.userLocation)

  useEffect(() => {
    if (userLocation) map.setView([userLocation.lat, userLocation.lng], 11, { animate: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLocation])

  useEffect(() => {
    if (!selectedStationId) return
    const st = stations.find((s) => s.id === selectedStationId)
    if (st) map.flyTo([st.lat, st.lng], Math.max(13, map.getZoom()), { duration: 0.6 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStationId])

  return null
}

function RecenterButton() {
  const map = useMap()
  const userLocation = useStore((s) => s.userLocation)
  return (
    <button
      onClick={() =>
        map.flyTo(
          [userLocation?.lat ?? MOSCOW_CENTER.lat, userLocation?.lng ?? MOSCOW_CENTER.lng],
          12,
          { duration: 0.6 },
        )
      }
      className="absolute bottom-24 right-3 z-[700] grid h-11 w-11 place-items-center rounded-full border border-ash bg-canvas text-ink shadow-ring transition hover:bg-sand"
      aria-label="Моё местоположение"
    >
      <LocateFixed size={20} />
    </button>
  )
}

export function MapView() {
  const stations = useStore((s) => s.stations)
  const filters = useStore((s) => s.filters)
  const userLocation = useStore((s) => s.userLocation)
  const selectStation = useStore((s) => s.selectStation)
  const selectedStationId = useStore((s) => s.selectedStationId)
  const routeStationId = useStore((s) => s.routeStationId)
  const recentlyUpdated = useStore((s) => s.recentlyUpdated)
  const now = useStore((s) => s.now)

  const visible = useMemo(
    () => selectStations(stations, filters, userLocation),
    [stations, filters, userLocation],
  )

  const routeStation = routeStationId
    ? stations.find((s) => s.id === routeStationId)
    : null
  const routeFrom = userLocation ?? MOSCOW_CENTER

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[MOSCOW_CENTER.lat, MOSCOW_CENTER.lng]}
        zoom={11}
        zoomControl={false}
        className="h-full w-full"
        preferCanvas
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={20}
        />

        <MarkerClusterGroup
          chunkedLoading
          maxClusterRadius={48}
          showCoverageOnHover={false}
          iconCreateFunction={clusterIcon}
        >
          {visible.map((st) => {
            const status = st.fuels[filters.fuel].status
            const pulsing = now - (recentlyUpdated[st.id] ?? 0) < 6000
            return (
              <Marker
                key={st.id}
                position={[st.lat, st.lng]}
                icon={pinIcon(status, pulsing, st.id === selectedStationId)}
                eventHandlers={{ click: () => selectStation(st.id) }}
              />
            )
          })}
        </MarkerClusterGroup>

        {userLocation && <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon()} />}

        {routeStation && (
          <Polyline
            positions={[
              [routeFrom.lat, routeFrom.lng],
              [routeStation.lat, routeStation.lng],
            ]}
            pathOptions={{ color: '#3b82f6', weight: 4, opacity: 0.8, dashArray: '8 8' }}
          />
        )}

        <MapController />
        <RecenterButton />
      </MapContainer>

      {/* Легенда */}
      <div className="pointer-events-none absolute left-3 top-3 z-[600] flex flex-col gap-1 rounded-2xl border border-ash bg-canvas/95 px-3 py-2 text-[11px] shadow-ring backdrop-blur">
        <LegendRow color="#16a34a" label="Есть" />
        <LegendRow color="#d97706" label="Мало / очередь" />
        <LegendRow color="#dc2626" label="Нет топлива" />
      </div>
    </div>
  )
}

function LegendRow({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-driftwood">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      {label}
    </div>
  )
}
