import { create } from 'zustand'

interface AppState {
  userType: 'client' | 'driver' | null
  setUserType: (type: 'client' | 'driver' | null) => void
  activeRide: any | null
  setActiveRide: (ride: any | null) => void
  location: { lat: number; lng: number } | null
  setLocation: (loc: { lat: number; lng: number } | null) => void
}

export const useStore = create<AppState>((set) => ({
  userType: null,
  setUserType: (type) => set({ userType: type }),
  activeRide: null,
  setActiveRide: (ride) => set({ activeRide: ride }),
  location: null,
  setLocation: (loc) => set({ location: loc }),
}))
