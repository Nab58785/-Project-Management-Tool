import { create } from 'zustand'

interface User {
  id: string
  name: string
  email: string
  token: string
}

interface AppState {
  user: User | null
  activeProject: string | null
  setUser: (user: User | null) => void
  setActiveProject: (projectId: string) => void
}

export const useAppStore = create<AppState>()((set) => ({
  user: null,
  activeProject: null,
  setUser: (user) => set({ user }),
  setActiveProject: (projectId) => set({ activeProject: projectId }),
}))
