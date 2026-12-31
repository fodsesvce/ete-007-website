import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, FileText, LockKeyhole, ShieldCheck, UploadCloud, Users } from 'lucide-react'
import * as tus from 'tus-js-client'
import './RegistrationPage.css'
import './RegistrationLoading.css'

type Member = { name: string; email: string; department: string; year: string; mobile: string; institution: string; district: string }
const empty = (): Member => ({ name: '', email: '', department: '', year: '', mobile: '', institution: '', district: '' })
const fieldLabels = { name: 'Full name', email: 'Email address', department: 'Department', year: 'Year of study', mobile: 'Mobile number', institution: 'Institution', district: 'District' } as const
const placeholders = { name: 'Enter full name', email: 'name@example.com', department: 'e.g. Computer Science', year: 'e.g. 3rd year', mobile: 'Enter mobile number', institution: 'Enter institution name', district: 'Enter district' } as const
const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/DoAElueR1DcCngwnYTI1dd'
const fallbackMime = (name: string) => name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream'

export default function RegistrationPage({ onHomeClick }: { onHomeClick: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  const [size, setSize] = useState(4)
  // Preserve the sixth member's details if the team size is changed temporarily.
  const [members, setMembers] = useState<Member[]>(() => Array.from({ length: 6 }, empty))
  const [teamName, setTeamName] = useState('')
  const [busy, setBusy] = useState(false)
  const [stage, setStage] = useState<'preparing' | 'uploading' | 'confirming'>('preparing')
  const [uploadPercent, setUploadPercent] = useState<number | null>(null)
  const loadingRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!busy) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    loadingRef.current?.focus()
    return () => { document.body.style.overflow = previousOverflow }
  }, [busy])
  const inFlight = useRef(false)
  const [submitted, setSubmitted] = useState(false)
  const successHeading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (submitted) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      successHeading.current?.focus()
    }
  }, [submitted])
  const [message, setMessage] = useState('')
  const errorRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (message && !busy) errorRef.current?.focus() }, [message, busy])
  const [file, setFile] = useState<File | null>(null)
  const change = (index: number, key: keyof Member, value: string) => setMembers((items) => items.map((item, i) => i === index ? { ...item, [key]: value } : item))
  const completed = members.slice(0, size).filter((member) => Object.values(member).every((value) => value.trim())).length

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (inFlight.current) return
    setMessage('')
    if (!file) { setMessage('Choose your pitch deck as a PDF.'); return }
    if (!file.name.toLowerCase().endsWith('.pdf') || (file.type && file.type !== 'application/pdf')) { setMessage('The pitch deck must be a PDF file.'); return }
    if (file.size >= 10_000_000) { setMessage('The pitch deck must be less than 10 MB.'); return }
    inFlight.current = true
    setUploadPercent(null)
    setStage('preparing')
    setBusy(true)
    try {
      const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
      if (!publicKey) throw Error('Registration is unavailable.')
      const mime = file.type || fallbackMime(file.name)
      const response = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'prepare', teamName, teamSize: size, members: members.slice(0, size), fileName: file.name, fileType: mime, fileSize: file.size }) })
      const result = await response.json()
      if (!response.ok) throw Error(result.error || 'Could not start upload.')
      setStage('uploading')
      await new Promise<void>((resolve, reject) => {
        const upload = new tus.Upload(file, { endpoint: `${result.endpoint}/sign`, headers: { apikey: publicKey, 'x-signature': result.token }, metadata: { bucketName: 'abstracts', objectName: result.path, contentType: mime }, chunkSize: 6 * 1024 * 1024, retryDelays: [0, 3000, 5000, 10000], uploadDataDuringCreation: true, removeFingerprintOnSuccess: true, storeFingerprintForResuming: false, onProgress: (sent, total) => { if (total > 0) setUploadPercent(Math.max(0, Math.min(100, Math.floor(sent / total * 100)))) }, onError: reject, onSuccess: () => resolve() })
        upload.start()
      })
      // Retrying the same intent uses the same registration ID, so an
      // uncertain response cannot create a second row for this submission.
      setStage('confirming')
      let confirmed = false
      for (let attempt = 0; attempt < 2 && !confirmed; attempt++) {
        try {
          const finish = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'finish', intent: result.intent }) })
          const outcome = await finish.json()
          confirmed = finish.ok && outcome.ok === true
        } catch { /* Retry the same intent once, not the whole upload. */ }
      }
      if (!confirmed) throw Error('Could not confirm registration.')
      setSubmitted(true)
    } catch {
      setMessage('Unable to confirm your registration. Please contact the organizers before retrying.')
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  if (submitted) {
    return (
      <main className="reg reg-success reg-dossier" aria-labelledby="success-heading">
        <div className="reg-dossier-grid" aria-hidden="true" />
        <div className="reg-dossier-shell">
          <header className="reg-dossier-top"><span>ETE 007 <b>//</b> EASE THE ERROR</span><span>7TH EDITION <b>/</b> SVCE</span></header>
          <section className="reg-dossier-content" aria-live="polite">
            <div className="reg-dossier-target" aria-hidden="true"><span><Check size={40} strokeWidth={1.5} /></span></div>
            <p className="reg-dossier-eyebrow">REGISTRATION RECEIVED <span>//</span> ETE 007</p>
            <h1 id="success-heading" ref={successHeading} tabIndex={-1}>MISSION <em>RECEIVED.</em></h1>
            <p className="reg-dossier-description">Your team details and pitch deck have been received.</p>
            <section className="reg-whatsapp" aria-labelledby="whatsapp-heading" style={{ width: 'min(100%, 800px)', textAlign: 'left', marginTop: 0, marginBottom: 28 }}>
              <div>
                <p className="reg-card-kicker">PARTICIPANT UPDATES</p>
                <h2 id="whatsapp-heading">Join the WhatsApp group</h2>
                <p>Get hackathon results and event updates in the participants’ group.</p>
              </div>
              {WHATSAPP_GROUP_URL ? (
                <a href={WHATSAPP_GROUP_URL} target="_blank" rel="noopener noreferrer" className="reg-whatsapp-link">JOIN WHATSAPP GROUP <ArrowRight size={16} aria-hidden="true" /></a>
              ) : <span className="reg-whatsapp-unavailable">Group link coming soon</span>}
            </section>
            <div className="reg-dossier-card">
              <div className="reg-dossier-card-head"><div><h2>MISSION DOSSIER</h2><p>TEAM REGISTRATION <span>//</span> ETE 007</p></div><span className="reg-dossier-stamp">RECEIVED <b>//</b> 007</span></div>
              <div className="reg-dossier-details"><div><span>TEAM NAME</span><strong>{teamName.trim()}</strong></div><div><span>TEAM SIZE</span><strong>{size} MEMBERS</strong><small>Including the team leader</small></div></div>
              <div className="reg-dossier-card-footer"><span>STATUS: <b>REGISTRATION RECEIVED</b></span><span>PITCH DECK: <b>RECEIVED</b></span></div>
            </div>
            <a className="reg-dossier-return" href="/" onClick={onHomeClick}>RETURN TO THE MISSION <ArrowRight size={17} aria-hidden="true" /></a>
          </section>
          <footer className="reg-dossier-footer"><span>ETE 007 <b>//</b> EASE THE ERROR — 7TH EDITION</span><span>YOUR REGISTRATION IS COMPLETE</span></footer>
        </div>
      </main>
    )
  }

  return (
    <main className="reg" aria-busy={busy}>
      {busy && (
        <div className="reg-loading-screen" role="dialog" aria-modal="true" aria-labelledby="reg-loading-title" aria-describedby="reg-loading-detail" tabIndex={-1} ref={loadingRef}>
          <div className="reg-loading-orbit" aria-hidden="true"><span /></div>
          <p className="reg-loading-kicker">ETE 007 / MISSION TRANSMISSION</p>
          <h2 id="reg-loading-title">Submitting your registration</h2>
          <p id="reg-loading-detail" role="status" aria-live="polite">
            {stage === 'preparing' ? 'Preparing your submission…' : stage === 'uploading' ? 'Uploading your pitch deck…' : 'Confirming your registration…'}
          </p>
          <div className="reg-loading-progress-wrap">
            {stage === 'uploading' && uploadPercent !== null ? (
              <>
                <div className="reg-loading-progress-label"><span>Pitch deck upload</span><span>{uploadPercent}%</span></div>
                <div className="reg-loading-progress" role="progressbar" aria-label="Pitch deck upload" aria-valuemin={0} aria-valuemax={100} aria-valuenow={uploadPercent}>
                  <span className="reg-loading-progress-fill" style={{ width: `${uploadPercent}%` }} />
                </div>
                {uploadPercent === 100 && <p className="reg-loading-upload-sent">Upload sent. Waiting for storage to respond…</p>}
              </>
            ) : (
              <div className="reg-loading-progress reg-loading-progress-indeterminate" role="progressbar" aria-label={stage === 'confirming' ? 'Confirming registration' : 'Preparing submission'}>
                <span className="reg-loading-progress-fill" />
              </div>
            )}
          </div>
          <p className="reg-loading-note">Please keep this page open until confirmation appears.</p>
        </div>
      )}
      <div className="reg-wrap" inert={busy}>
        <header className="reg-topbar">
          <a className="reg-back" href="/" onClick={onHomeClick}><ArrowLeft size={16} aria-hidden="true" /> Back to the mission</a>
          <span className="reg-topbar-code">ETE 007 <span>/</span> REGISTRATION</span>
        </header>

        <section className="reg-intro" aria-labelledby="registration-heading">
          <div className="reg-intro-copy">
            <p className="reg-eyebrow"><span className="reg-pulse" /> EASE THE ERROR <span>/</span> 7TH EDITION</p>
            <h1 id="registration-heading">Your mission<br /><em>starts here.</em></h1>
            <p className="reg-intro-text">Assemble your team, share your idea, and take your first step towards ETE 007.</p>
            <div className="reg-intro-tags"><span><b>01</b> TEAM</span><span><b>02</b> MEMBERS</span><span><b>03</b> PITCH DECK</span></div>
          </div>
        </section>


        <div className="reg-layout">
          <form id="registration-form" className="reg-form" onSubmit={submit}>
            <section className="reg-card" aria-labelledby="team-heading">
              <div className="reg-card-heading"><div className="reg-card-number">01</div><div><p className="reg-card-kicker">THE ROSTER</p><h2 id="team-heading">Team details</h2><p>Start by giving your team a name.</p></div><Users className="reg-heading-icon" size={20} aria-hidden="true" /></div>
              <div className="reg-team-grid">
                <label className="reg-field">Team name <span className="reg-required">*</span><input required name="teamName" maxLength={120} value={teamName} onChange={(event) => setTeamName(event.target.value)} placeholder="Enter your team name" /></label>
                <fieldset className="reg-size-field"><legend>Team size <span className="reg-required">*</span></legend><div className="reg-size-options">{[4, 5, 6].map((option) => <label className={`reg-size-option ${size === option ? 'is-selected' : ''}`} key={option}><input type="radio" name="teamSize" value={option} checked={size === option} onChange={() => setSize(option)} /><span>{option} members</span>{size === option && <Check size={15} aria-hidden="true" />}</label>)}</div><small>Including the team leader</small></fieldset>
              </div>
            </section>

            <div className="reg-section-heading"><div><p className="reg-card-kicker">02 / ASSEMBLE YOUR TEAM</p><h2>Meet the team</h2><p>Enter the details for every member, starting with your leader.</p></div><span>{String(completed).padStart(2, '0')} / {String(size).padStart(2, '0')} COMPLETED</span></div>
            {members.slice(0, size).map((member, index) => (
              <fieldset className="reg-card reg-member" key={index}>
                <legend className="reg-sr-only">{index === 0 ? 'Team leader' : `Team member ${index}`}</legend>
                <div className="reg-member-header"><div className="reg-member-avatar">{String(index + 1).padStart(2, '0')}</div><div><p className="reg-card-kicker">{index === 0 ? 'PRIMARY CONTACT' : `TEAM MEMBER / ${String(index + 1).padStart(2, '0')}`}</p><h3>{index === 0 ? 'Team leader' : `Team member ${index}`}</h3></div>{index === 0 && <span className="reg-lead-badge">LEAD</span>}</div>
                <div className="reg-fields-grid">{(Object.keys(fieldLabels) as Array<keyof Member>).map((key) => <label className="reg-field" key={key}>{fieldLabels[key]} <span className="reg-required">*</span><input required maxLength={key === 'name' ? 120 : 160} type={key === 'email' ? 'email' : 'text'} inputMode={key === 'mobile' ? 'tel' : undefined} value={member[key]} placeholder={placeholders[key]} onChange={(event) => change(index, key, event.target.value)} /></label>)}</div>
              </fieldset>
            ))}

            <section className="reg-card reg-abstract" aria-labelledby="abstract-heading">
              <div className="reg-card-heading"><div className="reg-card-number">03</div><div><p className="reg-card-kicker">YOUR IDEA, ON RECORD</p><h2 id="abstract-heading">Upload your Pitch Deck</h2><p>Share the idea your team is ready to bring to life.</p></div><FileText className="reg-heading-icon" size={20} aria-hidden="true" /></div>
              <label className="reg-upload"><UploadCloud size={25} aria-hidden="true" /><span className="reg-upload-title">{file ? file.name : 'Choose your pitch deck'}</span><span>{file ? `${(file.size / 1_000_000).toFixed(2)} MB · Select to change` : 'PDF only · Less than 10 MB'}</span><input required type="file" accept=".pdf,application/pdf" onChange={(event) => setFile(event.target.files?.[0] || null)} /></label>
            </section>
            <p className="reg-message" role="status" aria-live="polite" tabIndex={-1} ref={errorRef}>{message}</p>
            <button className="reg-submit" type="submit" disabled={busy}>{busy ? 'SUBMITTING...' : 'SUBMIT REGISTRATION'} <ArrowRight size={17} aria-hidden="true" /></button>
            <p className="reg-footer-note"><LockKeyhole size={14} aria-hidden="true" /> Review your team details before submitting.</p>
          </form>

          <aside className="reg-sidebar" aria-label="Registration summary"><div className="reg-summary"><p className="reg-card-kicker">MISSION DOSSIER <span>/ 007</span></p><h2>Registration<br /><em>briefing.</em></h2><p>Everything you need to complete your team’s entry.</p><div className="reg-summary-line" /><div className="reg-summary-item"><span>01</span><div><strong>Form your team</strong><small>4–6 members, including your leader</small></div></div><div className="reg-summary-item"><span>02</span><div><strong>Complete the roster</strong><small>Contact and academic details for all</small></div></div><div className="reg-summary-item"><span>03</span><div><strong>Attach your pitch deck</strong><small>PDF only · Less than 10 MB</small></div></div><div className="reg-summary-bottom"><ShieldCheck size={17} aria-hidden="true" /><span>ETE 007 <b> / </b> OPERATION: INNOVATION</span></div></div></aside>
        </div>
        <footer className="reg-page-footer"><span>FODSE <b>/</b> SVCE</span><span>ETE 007 — EASE THE ERROR</span></footer>
      </div>
    </main>
  )
}
