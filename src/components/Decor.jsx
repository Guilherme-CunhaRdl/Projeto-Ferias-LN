import { assets } from '../data/assets'

// Mascotes de jogos espalhados bem sutis no fundo.
export function BackgroundMascots() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <img
        src={assets.mascotes[0]}
        alt=""
        className="ln-cutout absolute -left-10 top-1/4 w-40 opacity-[0.07] blur-[1px] md:w-56"
      />
      <img
        src={assets.mascotes[1]}
        alt=""
        className="ln-cutout absolute right-4 top-10 w-32 opacity-[0.06] md:w-44"
      />
      <img
        src={assets.mascotes[2]}
        alt=""
        className="ln-cutout absolute bottom-10 left-1/3 w-28 opacity-[0.05] md:w-40"
      />
      <img
        src={assets.mascotes[3]}
        alt=""
        className="ln-cutout absolute -right-6 bottom-1/4 w-36 opacity-[0.07] md:w-52"
      />
      <img
        src={assets.mascotes[4]}
        alt=""
        className="ln-cutout absolute left-6 bottom-2 w-24 opacity-[0.06] md:w-36"
      />
    </div>
  )
}

// Bonecos da galera grandes nos cantos inferiores (tela de login).
export function CornerCrew() {
  const crew = Object.entries(assets.galera)
  const left = crew.slice(0, 3)
  const right = crew.slice(3)
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute bottom-0 left-0 flex items-end">
        {left.map(([nome, src]) => (
          <img
            key={nome}
            src={src}
            alt={nome}
            className="ln-cutout h-40 w-auto -ml-6 first:ml-0 opacity-80 md:h-64"
          />
        ))}
      </div>
      <div className="absolute bottom-0 right-0 flex items-end">
        {right.map(([nome, src]) => (
          <img
            key={nome}
            src={src}
            alt={nome}
            className="ln-cutout h-40 w-auto -mr-6 last:mr-0 opacity-80 md:h-64"
          />
        ))}
      </div>
    </div>
  )
}
