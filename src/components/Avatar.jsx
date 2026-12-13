// Avatar "rabiscado": contorno preto, cantos tortos, fallback com a inicial.
export default function Avatar({ profile, size = 40, ring = true }) {
  const dim = { width: size, height: size }
  const style = {
    ...dim,
    borderRadius: '255px 15px 225px 15px / 15px 225px 15px 255px',
    border: ring ? '2px solid #111111' : '1px solid #111111',
    backgroundColor: '#f5f1e8',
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
      className="flex items-center justify-center font-display text-ink"
      style={{ ...style, fontSize: size * 0.5 }}
    >
      {initial}
    </div>
  )
}
