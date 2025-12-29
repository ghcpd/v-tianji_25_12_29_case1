import { atom, selector, useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil'
import { recoilPersist } from 'recoil-persist'

const { persistAtom } = recoilPersist()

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

export const currentUserState = atom<User | null>({
  key: 'currentUserState',
  default: null,
  effects_UNSTABLE: [persistAtom]
})

export const isAuthenticatedState = selector({
  key: 'isAuthenticatedState',
  get: ({ get }) => get(currentUserState) !== null
})

export const preferencesState = atom<UserPreferences>({
  key: 'preferencesState',
  default: {
    theme: 'light',
    language: 'en',
    notifications: true
  },
  effects_UNSTABLE: [persistAtom]
})

export const useUser = () => useRecoilState(currentUserState)
export const useIsAuthenticated = () => useRecoilValue(isAuthenticatedState)
export const usePreferences = () => useRecoilState(preferencesState)

