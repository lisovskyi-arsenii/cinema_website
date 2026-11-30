import type { ReactNode } from 'react'

/** Frame of the sign-in and registration pages: on desktop a photo fills the space beside the form. */
export function AuthLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="auth">
      <div className="auth__photo" aria-hidden />
      <div className="auth__panel">{children}</div>
    </div>
  )
}
