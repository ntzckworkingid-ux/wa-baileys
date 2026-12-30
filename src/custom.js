const art = `
▄▄▄▄·  ▄▄▄· ▪  ▄▄▌  ▄▄▄ . ▄· ▄▌.▄▄ ·      ▄▄▄· ▄▄▌   ▄· ▄▌ ▄▄▄· 
▐█ ▀█▪▐█ ▀█ ██ ██•  ▀▄.▀·▐█▪██▌▐█ ▀.     ▐█ ▀█ ██•  ▐█▪██▌▐█ ▀█ 
▐█▀▀█▄▄█▀▀█ ▐█·██▪  ▐▀▀▪▄▐█▌▐█▪▄▀▀▀█▄    ▄█▀▀█ ██▪  ▐█▌▐█▪▄█▀▀█ 
██▄▪▐█▐█ ▪▐▌▐█▌▐█▌▐▌▐█▄▄▌ ▐█▀·.▐█▄▪▐█    ▐█ ▪▐▌▐█▌▐▌ ▐█▀·.▐█ ▪▐▌
·▀▀▀▀  ▀  ▀ ▀▀▀.▀▀▀  ▀▀▀   ▀ •  ▀▀▀▀      ▀  ▀ .▀▀▀   ▀ •  ▀  ▀ `;

export const customConfig = {
  banner: true,
  gradient: true,
  colorStart: [135, 206, 250], // biru muda
  colorEnd: [255, 255, 255],   // putih
  bannerText: ['THANKS USE MY BAILEYS', 'BAILEYS MADE BY NOTZACK', 'BASED ON ELAINA BAILEYS BY REXXHAYANASI', 'ALYABLYS'],
  pairingCode: 'ALYAZACK',
}

const lerp = (a, b, t) => Math.round(a + (b - a) * t)

const gradientColor = (t) => {
  const [r1, g1, b1] = customConfig.colorStart
  const [r2, g2, b2] = customConfig.colorEnd
  return [lerp(r1, r2, t), lerp(g1, g2, t), lerp(b1, b2, t)]
}

export const showBanner = () => {
  if (!customConfig.banner) return
  const G = globalThis
  if (G.__baileysBannerShown) return
  G.__baileysBannerShown = true

  const lines = art.split('\n')
  const total = Math.max(lines.length - 1, 1)
  const maxLen = Math.max(...lines.map(l => l.length), 1)

  const out = lines.map((line, i) => {
    let res = ''
    for (let x = 0; x < line.length; x++) {
      const ch = line[x]
      if (ch === '\u2800' || ch === ' ') {
        res += ch
        continue
      }
      // 60% naik per baris, 40% naik per kolom -> muda (kiri atas) ke gelap (kanan bawah)
      const t = Math.min(1, (i / total) * 0.6 + (x / maxLen) * 0.4)
      const [r, g, b] = gradientColor(t)
      res += `\x1b[38;2;${r};${g};${b}m${ch}`
    }
    return res + '\x1b[0m'
  })

  const SEP = '  •  '
  const header = customConfig.bannerText.join(SEP)
  const dividerLen = Math.max(header.length, maxLen)
  const divider = '-'.repeat(dividerLen)

  const [lr, lg, lb] = customConfig.colorStart
  const [dr, dg, db] = customConfig.colorEnd

  out.push('')
  out.push(`\x1b[1;38;2;${lr};${lg};${lb}m${header}\x1b[0m`)
  out.push(`\x1b[38;2;${dr};${dg};${db}m${divider}\x1b[0m`)
  out.push(
    `\x1b[1;38;2;${lr};${lg};${lb}mPairing Code : \x1b[1;38;2;255;255;255m${customConfig.pairingCode}\x1b[0m`
  )

  console.log(out.join('\n'))
}