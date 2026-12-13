// Imagens ficam em public/ e são referenciadas por caminho absoluto.
export const assets = {
  lnIcon: '/LN_icon.jpg',
  macaco: '/AO VIVO (1).png',
  tga: '/AO VIVO (2).png',
  // Novos bonecos "rabiscados" (linha preta, fundo branco).
  galera: {
    Rian: '/RianNovo.webp',
    Klayver: '/KlayverNovo.webp',
    Edivan: '/EdivanNovo.webp',
    Guilherme: '/GuilhermeNovo.webp',
    Breno: '/BrenoNovo.webp',
    Thuany: '/ThuanyNovo.webp',
    Eduardo: '/DuduNovo.webp',
    Victor: '/VictorNovo.webp',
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

// Cores de destaque do perfil (avatar/realce). Base P&B, acentos coloridos.
export const corPresets = [
  '#e8482b', // laranja-avermelhado
  '#f0a500', // mostarda
  '#18b566', // verde
  '#2bb3e8', // azul
  '#7c4dff', // roxo
  '#ff5c8a', // rosa
  '#141210', // preto
]
