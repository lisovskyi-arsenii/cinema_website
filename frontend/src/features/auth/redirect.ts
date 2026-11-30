const DEFAULT_PATH = '/profile'

export function safeRedirectPath(from: string | null): string {
  return from && from.startsWith('/') && !from.startsWith('//') ? from : DEFAULT_PATH
}
