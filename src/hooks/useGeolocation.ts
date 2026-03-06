import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useStore } from '../store/useStore'

export function useGeolocation(userId?: string, isOnline?: boolean) {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const setGlobalLocation = useStore((state) => state.setLocation)

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocalização não suportada pelo navegador.')
      return
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const newLoc = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
        setLocation(newLoc)
        setGlobalLocation(newLoc)
      },
      (err) => setError(err.message),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [setGlobalLocation])

  // Atualiza last_known_location a cada 30s
  useEffect(() => {
    if (!userId || !isOnline || !location) return

    const interval = setInterval(async () => {
      try {
        await supabase
          .from('profiles')
          .update({
            last_known_location: `POINT(${location.lng} ${location.lat})`,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId)
      } catch (err) {
        console.error('Failed to update location', err)
      }
    }, 30000)

    return () => clearInterval(interval)
  }, [userId, isOnline, location])

  return { location, error }
}
