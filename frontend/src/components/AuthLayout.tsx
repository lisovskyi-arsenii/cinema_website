import type { ReactNode } from 'react'

export function AuthLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="auth">
      <div className="auth__photo" aria-hidden />
      <div className="auth__panel">{children}</div>
    </div>
  )
}
