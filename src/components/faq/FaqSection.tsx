import { useState } from 'react'
import { tracks } from '../tracks/trackData'
import './FaqSection.css'

type Question = { q: string; a: string }
type Category = { title: string; tab: string; questions: Question[] }
const soon = 'Details coming soon.'

// Current-edition facts come from About, Timeline and the shared track data.
// Previous editions do not establish this edition's rules or benefits.
const categories: Category[] = [
  { title: 'Overview & Rules', tab: 'Overview', questions: [
    { q: 'What is Ease The Error 7.0 (ETE 007) all about?', a: 'ETE 007 is the seventh edition of Ease The Error, themed “Operation: Innovation”. The upcoming edition focuses on collaboration and real-world problem statements.' },
    { q: 'How is the competition structured across its different rounds?', a: 'The published timeline includes Round 1 submissions, a finalist announcement, a 24-hour hackathon and an awards ceremony. Detailed round rules: Details coming soon.' },
    { q: 'Who evaluates the submissions and makes the final decisions?', a: soon },
  ] },
  { title: 'Eligibility & Team Formation', tab: 'Teams', questions: [
    { q: 'Who is eligible to participate in ETE 007?', a: soon },
    { q: 'What are the team formation rules, and can I register or compete individually?', a: soon },
  ] },
  { title: 'Rounds & Evaluation', tab: 'Rounds', questions: [
    { q: 'What should participants know about Round 1?', a: 'The timeline includes the opening and conclusion of Round 1 submissions, followed by a finalist announcement. Submission requirements and deadlines: Details coming soon.' },
    { q: 'How are ideas and submissions evaluated, and when will the results be announced?', a: soon },
    { q: 'When and where will Round 2 take place?', a: soon },
    { q: 'What should shortlisted teams prepare for the on-site hackathon?', a: soon },
  ] },
  { title: 'Tracks & Problem Statements', tab: 'Tracks', questions: [
    { q: 'Which tracks are available for ETE 007?', a: `The listed tracks are ${tracks.map(track => track.title).join('; ')}.` },
    { q: 'Can a solution address multiple tracks, and how should teams select their primary track?', a: soon },
    { q: 'For the Cybersecurity track, must the problem and proposed solution focus entirely on security?', a: soon },
    { q: 'Are specific problem statements provided for each track, or can teams define their own challenges?', a: 'The Tracks section lists problem statements for each track. Whether teams may define their own challenges: Details coming soon.' },
    { q: 'Can teams reuse projects developed during previous hackathons or competitions?', a: soon },
  ] },
  { title: 'Prizes & Opportunities', tab: 'Prizes', questions: [
    { q: 'What will the winning teams receive?', a: soon },
    { q: 'Are there benefits and opportunities beyond the prizes?', a: soon },
  ] },
  { title: 'Hospitality & Accommodation', tab: 'Stay', questions: [
    { q: 'Will accommodation be provided for shortlisted finalists?', a: soon },
    { q: 'Will food and refreshments be provided during the hackathon?', a: soon },
  ] },
  { title: 'Mentorship & Networking', tab: 'Mentors', questions: [
    { q: 'Will participants have opportunities to interact with mentors, industry professionals and other participants?', a: soon },
  ] },
  { title: 'Registration', tab: 'Entry', questions: [
    { q: 'How can we register our team for ETE 007?', a: soon },
    { q: 'Is there a registration fee to participate in ETE 007?', a: soon },
  ] },
]

/** The existing tactile drawer, browsed one category at a time. */
export default function FaqSection() {
  const [selectedCategory, setSelectedCategory] = useState(0)
  const [openCard, setOpenCard] = useState<number | null>(0)
  const category = categories[selectedCategory]
  const categoryNumber = String(selectedCategory + 1).padStart(2, '0')

  return (
    <section id="faq" className="fq" aria-labelledby="faq-title">
      <div className="fq-wrap">
        <header className="fq-head">
          <p className="fq-label">05 / FIELD INTELLIGENCE</p>
          <h2 className="fq-title" id="faq-title">Mission briefing.</h2>
          <p className="fq-lead">Frequently asked questions for your next move.</p>
          <nav className="fq-categories" aria-label="FAQ categories">
            {categories.map((item, index) => (
              <button
                key={item.title}
                type="button"
                className="fq-category"
                aria-pressed={selectedCategory === index}
                aria-controls="faq-drawer-panel"
                onClick={() => { setSelectedCategory(index); setOpenCard(null) }}
              >
                <span className="fq-category-no" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span>{item.title}</span>
              </button>
            ))}
          </nav>
        </header>
        <div className="fq-cabinet">
          <div className="fq-category-heading" aria-live="polite" aria-atomic="true">
            <h3 id="faq-category-title">{categoryNumber}. {category.title}</h3>
            <span>{category.questions.length} questions / {categoryNumber} of 08</span>
          </div>
          <div id="faq-drawer-panel" role="region" aria-labelledby="faq-category-title">
            <div className="fq-tray" key={category.title}>
              {category.questions.map((card, index) => {
                const id = `faq-${selectedCategory}-${index}`
                const expanded = openCard === index
                return (
                  <details
                    className="fq-card"
                    key={card.q}
                    open={expanded}
                  >
                    <summary
                      className="fq-edge"
                      id={`${id}-question`}
                      aria-expanded={expanded}
                      aria-controls={`${id}-answer`}
                      onClick={(event) => {
                        event.preventDefault()
                        setOpenCard(current => current === index ? null : index)
                      }}
                    >
                      <span className="fq-q">{card.q}</span>
                      <span className="fq-mark" aria-hidden="true" />
                    </summary>
                    <div className="fq-face" id={`${id}-answer`} role="region" aria-labelledby={`${id}-question`}>
                      <p className="fq-a">{card.a}</p>
                    </div>
                  </details>
                )
              })}
            </div>
          </div>
          
        </div>
      </div>
    </section>
  )
}


