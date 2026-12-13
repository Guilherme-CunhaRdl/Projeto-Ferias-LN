import { assets } from '../data/assets'

// Mascotes de jogos bem sutis no fundo (multiply pra "imprimir" no papel).
export function BackgroundMascots() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <img
        src={assets.mascotes[0]}
        alt=""
        className="ln-cutout absolute -left-10 top-1/4 w-40 opacity-[0.06] md:w-56"
      />
      <img
        src={assets.mascotes[1]}
        alt=""
        className="ln-cutout absolute right-4 top-10 w-32 opacity-[0.05] md:w-44"
      />
      <img
        src={assets.mascotes[2]}
        alt=""
        className="ln-cutout absolute bottom-10 left-1/3 w-28 opacity-[0.04] md:w-40"
      />
      <img
        src={assets.mascotes[3]}
        alt=""
        className="ln-cutout absolute -right-6 bottom-1/4 w-36 opacity-[0.06] md:w-52"
      />
      <img
        src={assets.mascotes[4]}
        alt=""
        className="ln-cutout absolute left-6 bottom-2 w-24 opacity-[0.05] md:w-36"
      />
    </div>
  )
}

// Bonecos da galera grandes nos cantos inferiores (tela de login).
export function CornerCrew() {
  const crew = Object.entries(assets.galera)
  const half = Math.ceil(crew.length / 2)
  const left = crew.slice(0, half)
  const right = crew.slice(half)
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute bottom-0 left-0 flex items-end">
        {left.map(([nome, src]) => (
          <img
            key={nome}
            src={src}
            alt={nome}
            className="ln-cutout h-28 w-auto -ml-4 first:ml-0 opacity-90 md:h-48"
          />
        ))}
      </div>
      <div className="absolute bottom-0 right-0 flex items-end">
        {right.map(([nome, src]) => (
          <img
            key={nome}
            src={src}
            alt={nome}
            className="ln-cutout h-28 w-auto -mr-4 last:mr-0 opacity-90 md:h-48"
          />
        ))}
      </div>
    </div>
  )
}
