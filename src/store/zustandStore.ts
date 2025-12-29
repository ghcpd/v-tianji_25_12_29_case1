import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

interface UserState {
  currentUser: User | null
  isAuthenticated: boolean
  preferences: UserPreferences
}

interface User {
  id: number
  name: string
  email: string
}

interface UserPreferences {
  theme: 'light' | 'dark'
  language: string
  notifications: boolean
}

interface UserActions {
  setUser: (user: User) => void
  logout: () => void
  updatePreferences: (preferences: Partial<UserPreferences>) => void
}

type UserStore = UserState & UserActions

export const useUserStore = create<UserStore>()(
  devtools(
    persist(
      (set) => ({
        currentUser: null,
        isAuthenticated: false,
        preferences: {
          theme: 'light',
          language: 'en',
          notifications: true
        },
        setUser: (user) => set({ currentUser: user, isAuthenticated: true }),
        logout: () => set({ currentUser: null, isAuthenticated: false }),
        updatePreferences: (preferences) =>
          set((state) => ({
            preferences: { ...state.preferences, ...preferences }
          }))
      }),
      {
        name: 'user-storage'
      }
    )
  )
)

