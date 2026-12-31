import { problemStatements } from './problemStatements'


export interface ProblemStatement {
  id: string
  title: string
  background: string
  description: string
  category: string
}

export interface Track {
  id: string
  number: string
  coverImage: string
  title: string
  shortTitle: string
  subtitle: string
  description: string
  color: string
  accent: string
  textColor: string
  spineWidth: number
  height: number
  problems: ProblemStatement[]
}

const trackDefinitions: Track[] = [
  {
    id: 'accessibility',
    number: '01',
    coverImage: '/images/tracks/track-01-960.webp',
    title: 'Accessibility',
    shortTitle: 'ACCESSIBILITY',
    subtitle: 'INCLUSION / ACCESS',
    description: 'Explore technology that makes products and services more accessible.',
    color: '#663c2e',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [],
  },
  {
    id: 'fintech',
    number: '02',
    coverImage: '/images/tracks/track-02-960.webp',
    title: 'Fintech',
    shortTitle: 'FINTECH',
    subtitle: 'FINANCE / TECHNOLOGY',
    description: 'Explore technology for financial services and financial access.',
    color: '#51452c',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [],
  },
  {
    id: 'edtech',
    number: '03',
    coverImage: '/images/tracks/track-03-960.webp',
    title: 'Edtech',
    shortTitle: 'EDTECH',
    subtitle: 'EDUCATION / TECHNOLOGY',
    description: 'Explore technology that supports learning and education.',
    color: '#37465a',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [],
  },
  {
    id: 'envitech',
    number: '04',
    coverImage: '/images/tracks/track-04-960.webp',
    title: 'Envitech',
    shortTitle: 'ENVITECH',
    subtitle: 'ENVIRONMENT / TECHNOLOGY',
    description: 'Explore technology for environmental challenges.',
    color: '#304b36',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [],
  },
  {
    id: 'infrastructure',
    number: '05',
    coverImage: '/images/tracks/track-05-960.webp',
    title: 'Infrastructure',
    shortTitle: 'INFRASTRUCTURE',
    subtitle: 'SYSTEMS / INFRASTRUCTURE',
    description: 'Explore technology for infrastructure and essential systems.',
    color: '#36484c',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [],
  },
  {
    id: 'logistics',
    number: '06',
    coverImage: '/images/tracks/track-06-960.webp',
    title: 'Logistics and Supply Chain',
    shortTitle: 'LOGISTICS',
    subtitle: 'LOGISTICS / SUPPLY CHAIN',
    description: 'Explore solutions for logistics and supply chains.',
    color: '#66503b',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [],
  },
  {
    id: 'disaster-management',
    number: '07',
    coverImage: '/images/tracks/track-07-960.webp',
    title: 'Disaster Management and Crowd Controlling',
    shortTitle: 'DISASTER MANAGEMENT',
    subtitle: 'DISASTER / CROWD MANAGEMENT',
    description: 'Explore technology for disaster management and crowd control.',
    color: '#70392e',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [],
  },
  {
    id: 'defence',
    number: '08',
    coverImage: '/images/tracks/track-08-960.webp',
    title: 'Defence',
    shortTitle: 'DEFENCE',
    subtitle: 'DEFENCE / TECHNOLOGY',
    description: 'Explore technology for defence challenges.',
    color: '#453c4b',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [],
  },
  {
    id: 'sporttech',
    number: '09',
    coverImage: '/images/tracks/track-09-960.webp',
    title: 'Sporttech',
    shortTitle: 'SPORTTECH',
    subtitle: 'SPORT / TECHNOLOGY',
    description: 'Explore technology for sport and athletic activity.',
    color: '#385057',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [],
  },
  {
    id: 'open-track',
    number: '10',
    coverImage: '/images/tracks/track-10-960.webp',
    title: 'Open Track',
    shortTitle: 'OPEN TRACK',
    subtitle: 'OPEN / INNOVATION',
    description: 'Explore an idea of your choice in the open track.',
    color: '#564435',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [],
  },
]

export const tracks: Track[] = trackDefinitions.map((track) => ({
  ...track,
  problems: problemStatements[track.id] ?? [],
}))
