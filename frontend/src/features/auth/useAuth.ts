import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '../../api/auth'
import type { LoginRequest, RegisterRequest } from '../../types/api'
import { forgetSession, ME_KEY } from './session'

const FIVE_MINUTES_MS = 5 * 60 * 1000

export function useCurrentUser() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: authApi.me,
    staleTime: FIVE_MINUTES_MS,
    retry: false,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: LoginRequest) => authApi.login(request),
    onSuccess: (user) => queryClient.setQueryData(ME_KEY, user),
  })
}

export function useRegister() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: RegisterRequest) => authApi.register(request),
    onSuccess: (user) => queryClient.setQueryData(ME_KEY, user),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => forgetSession(queryClient),
  })
}
