export const MAX_FILE_BYTES = 20_000_000
export type Member = { name: string; email: string; department: string; year: string; mobile: string; institution?: string; district?: string }
export type RegistrationInput = { teamName: string; teamSize: 4 | 5 | 6; members: Member[] }
const text = (value: unknown, max: number) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max
export function validateRegistration(fields: Record<string, string>, file: { name: string; mime: string; bytes: Buffer }, allowLegacyMembers = false): RegistrationInput {
  const teamName = fields.teamName?.trim()
  if (!text(teamName, 120)) throw new Error('Team name is required (maximum 120 characters).')
  let members: unknown
  try { members = JSON.parse(fields.members || '') } catch { throw new Error('Members must be valid JSON.') }
  const teamSize = Number(fields.teamSize)
  if (![4, 5, 6].includes(teamSize) || !Array.isArray(members) || members.length !== teamSize) throw new Error('Team size and member count must both be 4, 5 or 6.')
  const clean = members.map((member: any, index): Member => {
    if (!member || !['name', 'email', 'department', 'year', 'mobile'].every(key => text(member[key], key === 'name' ? 120 : 160))) throw new Error(`Complete every field for ${index === 0 ? 'the leader' : `member ${index + 1}`}.`)
    const isLegacy = allowLegacyMembers && member.institution === undefined && member.district === undefined
    if (!isLegacy && (!text(member.institution, 160) || !text(member.district, 160))) throw new Error(`Enter an institution and district for member ${index + 1}.`)
    const email = member.email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error(`Enter a valid email for member ${index + 1}.`)
    if (!/^[+()\d .-]{7,25}$/.test(member.mobile.trim())) throw new Error(`Enter a valid mobile number for member ${index + 1}.`)
    return { name: member.name.trim(), email, department: member.department.trim(), year: member.year.trim(), mobile: member.mobile.trim(), ...(isLegacy ? {} : { institution: member.institution.trim(), district: member.district.trim() }) }
  })
  if (!file?.bytes?.length) throw new Error('Abstract file is required.')
  if (file.bytes.length > MAX_FILE_BYTES) throw new Error('Abstract exceeds the 20 MB limit.')
  const ext = file.name.toLowerCase().split('.').pop()
  const allowed: Record<string, string[]> = { pdf: ['application/pdf'], ppt: ['application/vnd.ms-powerpoint', 'application/octet-stream'], pptx: ['application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/zip', 'application/octet-stream'] }
  if (!ext || !allowed[ext]?.includes(file.mime)) throw new Error('Abstract must be a PDF, PPT or PPTX file.')
  if (ext === 'pdf' && file.bytes.subarray(0, 5).toString() !== '%PDF-') throw new Error('PDF file signature is invalid.')
  if (ext === 'ppt' && !file.bytes.subarray(0, 8).equals(Buffer.from([0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1]))) throw new Error('PPT file signature is invalid.')
  if ((ext === 'pptx') && file.bytes.subarray(0, 2).toString() !== 'PK') throw new Error('PPTX file signature is invalid.')
  return { teamName, teamSize: teamSize as 4 | 5 | 6, members: clean }
}
