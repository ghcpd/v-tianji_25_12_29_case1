import { atom, useAtom, useAtomValue, useSetAtom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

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

const currentUserAtom = atom<User | null>(null)
const isAuthenticatedAtom = atom((get) => get(currentUserAtom) !== null)

const preferencesAtom = atomWithStorage<UserPreferences>('user-preferences', {
  theme: 'light',
  language: 'en',
  notifications: true
})

const setUserAtom = atom(
  null,
  (get, set, user: User) => {
    set(currentUserAtom, user)
  }
)

const logoutAtom = atom(
  null,
  (get, set) => {
    set(currentUserAtom, null)
  }
)

const updatePreferencesAtom = atom(
  null,
  (get, set, updates: Partial<UserPreferences>) => {
    const current = get(preferencesAtom)
    set(preferencesAtom, { ...current, ...updates })
  }
)

export const useUser = () => useAtom(currentUserAtom)
export const useIsAuthenticated = () => useAtomValue(isAuthenticatedAtom)
export const usePreferences = () => useAtom(preferencesAtom)
export const useSetUser = () => useSetAtom(setUserAtom)
export const useLogout = () => useSetAtom(logoutAtom)
export const useUpdatePreferences = () => useSetAtom(updatePreferencesAtom)

