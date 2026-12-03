import { useState } from 'react'

interface ShareButtonsProps {
  title: string
  url?: string
}

export function ShareButtons({ title, url = globalThis.location.href }: Readonly<ShareButtonsProps>) {
  const [copied, setCopied] = useState(false)
  
  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)

      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      globalThis.prompt('Скопіюйте посилання:', url)
    }
  }

  return (
    <div className="share" aria-label="Поділитися">
      <span>Поділитися:</span>
      <a className="btn btn--secondary" href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <a className="btn btn--secondary" href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`} target="_blank" rel="noopener noreferrer">Telegram</a>
      <a className="btn btn--secondary" href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`} target="_blank" rel="noopener noreferrer">X</a>
      <button type="button" className="btn btn--secondary" onClick={() => void copyLink()}>
        {copied ? 'Скопійовано' : 'Копіювати'}
      </button>
    </div>
  )
}
