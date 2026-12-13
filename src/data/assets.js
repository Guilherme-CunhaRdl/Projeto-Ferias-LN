// Imagens ficam em public/ e são referenciadas por caminho absoluto.
export const assets = {
  lnIcon: '/LN_icon.jpg',
  macaco: '/AO VIVO (1).png',
  tga: '/AO VIVO (2).png',
  galera: {
    Rian: '/Rian (2).png',
    Klayver: '/Klayver (2).png',
    Edivan: '/Edivan.png',
    Guilherme: '/Guilherme (2).png',
    Breno: '/Breno (2).png',
    Thuany: '/Thuany.png',
  },
  mascotes: ['/CupheadCharacterPose.png', '/Peak.png', '/Pico.png', '/LegoBAtamn.webp', '/Nerd.png'],
}

// Opções de avatar pré-definidas (os bonecos da galera), usadas no perfil
// quando o usuário ainda não fez upload de uma imagem própria.
export const avatarPresets = Object.entries(assets.galera).map(([nome, src]) => ({
  id: nome.toLowerCase(),
  nome,
  src,
}))

// Cores de destaque sugeridas para o perfil.
export const corPresets = [
  '#ff1e1e', // ln-red
  '#ff8a00',
  '#ffd400',
  '#3ddc84',
  '#00b3ff',
  '#8a5cff',
  '#ff4fa3',
  '#ffffff',
]
