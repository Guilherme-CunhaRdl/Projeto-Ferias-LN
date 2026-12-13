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

// Paleta preto & branco (estilo caderno de rabiscos). A "cor" de cada perfil
// agora é só um tom de cinza/preto usado nos detalhes à mão.
export const corPresets = [
  '#111111', // grafite
  '#333333',
  '#555555',
  '#777777',
  '#2b2b2b',
  '#000000',
]
