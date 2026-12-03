export function safeFilename(name: string): string {
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  const ext = dot > 0 ? name.slice(dot + 1) : ''

  const cleanBase =
    base
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'photo'

  const cleanExt = ext.toLowerCase().replace(/[^a-z0-9]/g, '')

  return `${Date.now()}-${cleanBase}${cleanExt ? `.${cleanExt}` : ''}`
}
