import { useState } from 'react'
import './FaqSection.css'

type Question = { q: string; a: string }
type Category = { title: string; tab: string; questions: Question[] }
const categories: Category[] = [
  { title: "Overview & Rules", tab: "Overview", questions: [
    { q: "What is Ease The Error 7.0 (ETE 007) all about?", a: "Ease The Error 7.0 is a 24-hour hackathon organised by the Forum of Data Science Engineers (FODSE). It brings innovative minds together to identify real-world challenges and develop practical, technology-driven solutions, while showcasing technical skills, creativity and problem-solving abilities." },
    { q: "How is the competition structured across its different rounds?", a: "Round 1 consists of idea submission and online screening. Teams submit a PowerPoint presentation explaining their proposed solution, and selected teams present their ideas to an evaluation panel. Round 2 is an on-site 24-hour hackathon where shortlisted teams develop and demonstrate their solutions." },
    { q: "Who evaluates the submissions and makes the final decisions?", a: "A panel of industry professionals, subject-matter experts, academicians and FODSE club officials will evaluate submissions, shortlist teams and determine the winners. The judges' decisions are final." },
  ] },
  { title: "Eligibility & Team Formation", tab: "Teams", questions: [
    { q: "Who is eligible to participate in ETE 007?", a: "All engineering students, irrespective of their academic year, from any recognized institution are eligible to participate. Students from different colleges are also allowed to form a team and compete together." },
    { q: "What are the team formation rules, and can I register or compete individually?", a: "Each team must consist of a minimum of 4 and a maximum of 6 members. Individual participation is not permitted. Teams can consist of students from the same institution or different institutions." },
  ] },
  { title: "Rounds & Evaluation", tab: "Rounds", questions: [
    { q: "What should participants know about Round 1?", a: "Teams must submit a PowerPoint presentation explaining their proposed solution. Selected teams will be invited to present their ideas and approach to the evaluation panel during online screening, from 21 to 27 January 2027." },
    { q: "How are ideas and submissions evaluated, and when will the results be announced?", a: "Submissions are evaluated on innovation and originality, problem relevance and clarity, technical feasibility, practical implementation, and potential impact and scalability. Round 1 results will be announced on 30 January 2027; the official communication channel will be announced." },
    { q: "When and where will Round 2 take place?", a: "Round 2 is an on-site hackathon. Its date, venue and schedule are to be announced through official ETE 007 communication channels. Shortlisted teams will receive details in advance." },
    { q: "What should shortlisted teams prepare for the on-site hackathon?", a: "Bring your own laptops, necessary accessories and valid college ID cards. Have your development tools and software requirements ready, prepare to develop and demonstrate a working prototype, and follow the organisers’ guidelines and instructions." },
  ] },
  { title: "Tracks & Problem Statements", tab: "Tracks", questions: [
    { q: "Which tracks are available for ETE 007?", a: "The available tracks are Accessibility; Fintech; Edtech; Envitech; Infrastructure; Logistics and Supply Chain; Disaster Management and Crowd Controlling; Defence; Sporttech; and Open Track." },
    { q: "Can a solution address multiple tracks, and how should teams select their primary track?", a: "Yes. A solution may address multiple tracks, but teams must select one primary track during registration. Choose the track that best represents the core problem, rather than the technologies used." },
    { q: "Are specific problem statements provided for each track, or can teams define their own challenges?", a: "Specific problem statements will be provided for each track. The Open Track also allows teams to identify their own real-world problems and propose solutions beyond the predefined problem statements." },
    { q: "Can teams reuse projects developed during previous hackathons or competitions?", a: "Participants are encouraged to bring fresh ideas and meaningful innovations. Previously developed projects should not be submitted as entirely new solutions without significant improvements or modifications." },
  ] },
  { title: "Prizes & Opportunities", tab: "Prizes", questions: [
    { q: "What will the winning teams receive?", a: "Winning teams will receive cash prizes, recognition, certificates and other rewards. Detailed prize distributions and additional benefits will be announced through official event channels." },
    { q: "Are there benefits and opportunities beyond the prizes?", a: "Participants can interact with industry professionals and domain experts, receive mentor feedback, showcase their solutions to judges, network with other innovators, and explore collaboration and further development opportunities." },
  ] },
  { title: "Hospitality & Accommodation", tab: "Stay", questions: [
    { q: "Will accommodation be provided for shortlisted finalists?", a: "Accommodation arrangements, including the venue, are not yet confirmed. Details will be communicated to participants once confirmed." },
    { q: "Will food and refreshments be provided during the hackathon?", a: "Yes. Food and refreshments will be provided to participants throughout the 24-hour hackathon." },
  ] },
  { title: "Mentorship & Networking", tab: "Mentors", questions: [
    { q: "Will participants have opportunities to interact with mentors, industry professionals and other participants?", a: "Yes. Participants can interact with industry professionals, mentors, judges and fellow participants, gaining insights, technical guidance and industry perspectives on their solutions." },
  ] },
  { title: "Registration", tab: "Entry", questions: [
    { q: "How and when can we register our team for ETE 007?", a: "Registration opens on 27 December 2026 and closes on 20 January 2027. Use the Register option on this website to visit the registration page and provide the required team and member details before the deadline." },
    { q: "Is there a registration fee to participate in ETE 007?", a: "Round 1 registration is free. Shortlisted teams qualifying for Round 2 must pay a participation fee; the amount and payment procedure will be communicated to those teams." },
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


