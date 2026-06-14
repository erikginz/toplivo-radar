import { useEffect } from 'react'
import { useStore } from '../store/useStore'
import { MOSCOW_CENTER } from '../lib/geo'

/**
 * Запрашивает геолокацию браузера один раз.
 * При отказе / ошибке — фолбэк на центр Москвы.
 */
export function useGeolocation() {
  const setUserLocation = useStore((s) => s.setUserLocation)
  const setLocationStatus = useStore((s) => s.setLocationStatus)

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setUserLocation(MOSCOW_CENTER)
      setLocationStatus('denied')
      return
    }
    setLocationStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocationStatus('granted')
      },
      () => {
        setUserLocation(MOSCOW_CENTER)
        setLocationStatus('denied')
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 },
    )
  }, [setUserLocation, setLocationStatus])
}
