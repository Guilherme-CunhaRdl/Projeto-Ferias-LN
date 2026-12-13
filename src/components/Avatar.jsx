// Avatar circular com fallback para inicial do nome.
export default function Avatar({ profile, size = 40, ring = true }) {
  const dim = { width: size, height: size }
  const border = ring ? { boxShadow: `0 0 0 2px ${profile?.cor || '#ff1e1e'}` } : {}

  if (profile?.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt={profile.display_name}
        className="rounded-full object-cover"
        style={{ ...dim, ...border }}
      />
    )
  }
  const initial = (profile?.display_name || '?').trim().charAt(0).toUpperCase()
  return (
    <div
      className="flex items-center justify-center rounded-full font-display text-white"
      style={{
        ...dim,
        ...border,
        backgroundColor: profile?.cor || '#ff1e1e',
        fontSize: size * 0.42,
      }}
    >
      {initial}
    </div>
  )
}
