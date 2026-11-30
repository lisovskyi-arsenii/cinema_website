import { GOOGLE_LOGIN_URL } from '../../api/auth'
import { GoogleIcon } from '../../components/GoogleIcon'

export function GoogleButton({ label = 'Продовжити з Google' }: Readonly<{ label?: string }>) {
  return (
    <>
      <div className="divider"><span>або</span></div>
      <a className="btn btn--google" href={GOOGLE_LOGIN_URL}>
        <GoogleIcon />
        {label}
      </a>
    </>
  )
}
