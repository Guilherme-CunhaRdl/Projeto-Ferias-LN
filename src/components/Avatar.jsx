// Avatar arredondado com contorno de caneta; fallback com a inicial.
export default function Avatar({ profile, size = 40, ring = true }) {
  const style = {
    width: size,
    height: size,
    borderRadius: '9999px',
    border: ring ? '2px solid #141210' : '1px solid #141210',
    backgroundColor: profile?.cor || '#f0a500',
  }

  if (profile?.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt={profile.display_name}
        className="object-cover"
        style={style}
      />
    )
  }
  const initial = (profile?.display_name || '?').trim().charAt(0).toUpperCase()
  return (
    <div
      className="flex items-center justify-center font-display font-bold text-white"
      style={{ ...style, fontSize: size * 0.45 }}
    >
      {initial}
    </div>
  )
}
