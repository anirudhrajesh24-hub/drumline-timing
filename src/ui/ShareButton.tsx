import { useState } from 'react'
import type { Rep, Session } from '../session.ts'
import { shareLink } from '../store/share.ts'

export function ShareButton({ session, rep }: { session: Session; rep: Rep }) {
  const [link, setLink] = useState<{ repId: string; url: string; copied: boolean } | null>(null)
  const share = async () => {
    const url = shareLink(rep, session.setup, session.simulated)
    let copied = true
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      copied = false // some browsers block copying, so the box below shows the link either way
    }
    setLink({ repId: rep.id, url, copied })
  }
  const shown = link?.repId === rep.id ? link : null
  return (
    <>
      <button onClick={() => void share()}>Share this rep</button>
      {shown && (
        <label className="field share">
          <span role="status">{shown.copied ? 'Link copied' : 'Copy this link'}</span>
          <input type="text" readOnly value={shown.url} onFocus={(e) => e.target.select()} />
          <small>The link holds only the hit times, tempo, pad count. No names.</small>
        </label>
      )}
    </>
  )
}
