export const duration = 16
export const cuts = [0, 3.6, 5.8, 8.5, 11.6]
export const stills = [2.8, 4.7, 7.5, 10.4, 15]

const gold = '#ffd577'
const mint = '#5cf4de'
const clamp = n => Math.max(0, Math.min(1, n))
function ease(t, from, to) {
  const x = clamp((t - from) / (to - from))
  return x * x * (3 - 2 * x)
}

export function createFilm(canvas, cafe) {
  const ctx = canvas.getContext('2d')
  // Reference coordinates correspond to the original 1536 × 1024 photograph.
  const scale = canvas.width / 768
  function line(path, color, width, glow) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.shadowColor = color
    ctx.shadowBlur = glow * scale
    ctx.stroke(path)
    ctx.shadowBlur = 0
  }

  function photo(x, y, size, angle) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(size, size)
    ctx.shadowBlur = 18 * scale
    ctx.shadowColor = '#020b12aa'
    ctx.fillStyle = '#fff4da'
    ctx.fillRect(-66, -76, 132, 152)
    ctx.shadowBlur = 0
    // A detail from the café window becomes the speaker's photograph.
    ctx.drawImage(cafe, 706, 50, 154, 154, -59, -69, 118, 118)
    ctx.restore()
  }

  function call(t) {
    const pulse = (t - 3.6) * 1.5
    ctx.save()
    ctx.translate(402 + Math.sin(pulse * 24) * 2, 440)
    ctx.save()
    ctx.transform(.61, .41, -1.04, .11, 0, 0)
    ctx.fillStyle = '#063a40'
    ctx.shadowColor = mint
    ctx.shadowBlur = 20 * scale
    ctx.beginPath()
    ctx.roundRect(-41, -21, 82, 42, 6)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = mint
    ctx.beginPath()
    ctx.arc(0, 0, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#063a40'
    ctx.fill(new Path2D('M -8 -7 Q -5 -10 -3 -7 L -1 -3 L -4 -1 Q -2 3 2 4 L 4 1 L 9 4 Q 10 8 6 9 Q -5 7 -9 -4 Z'))
    ctx.restore()
    ctx.rotate(.6)
    ctx.scale(1, .55)
    for (let i = 0; i < 3; i++) {
      const phase = (pulse + i / 3) % 1
      ctx.globalAlpha = 1 - phase
      const ring = new Path2D()
      ring.arc(0, 0, 40 + phase * 110, 0, Math.PI * 2)
      line(ring, mint, 3, 5)
    }
    ctx.restore()
  }

  function everyday(t) {
    const returning = t >= 11.6
    const zoom = returning ? 1.3 - .28 * ease(t, 12, 15.6) : 1 + .09 * ease(t, 0, 3.6)
    const pan = ease(t, 3.6, 5.7)
    const focusX = returning ? 242 : 384 + 18 * pan
    const focusY = returning ? 185 : 250 + 190 * pan
    // Keep the entire frame covered during the push-in.
    const factor = zoom + (returning ? 0 : 1.25 * pan)
    ctx.save()
    const offsetX = Math.max(768 - 768 * factor, Math.min(0, 384 - focusX * factor))
    const offsetY = Math.max(512 - 512 * factor, Math.min(0, 256 - focusY * factor))
    ctx.translate(offsetX, offsetY)
    ctx.scale(factor, factor)
    ctx.drawImage(cafe, 0, 0, 768, 512)
    if (t >= 3.6 && !returning) call(t)

    const length = returning ? .3 : ease(t, .35, 2.8)
    const curl = 12 * Math.sin(t * 3)
    const thread = new Path2D()
    thread.moveTo(273, 312)
    thread.bezierCurveTo(340, 310 + curl, 320, 218, 389, 212)
    ctx.save()
    ctx.globalAlpha = returning ? .85 : 1 - ease(t, 3.6, 4.5)
    ctx.setLineDash([length * 180, 400])
    if (length > 0) line(thread, gold, 3, 9)
    ctx.restore()
    if (!returning && t > 1.6) {
      ctx.globalAlpha = ease(t, 1.6, 2.5) * (1 - ease(t, 3.6, 4.5))
      photo(390, 195 + curl / 3, .56 * ease(t, 1.6, 2.6), -.12)
    }
    ctx.restore()
  }

  function abstract(t) {
    const interference = ease(t, 8.5, 11.4)
    const opacity = ctx.globalAlpha
    const orbit = (t - 5.8) * 1.65
    const radius = 158 + 7 * Math.sin(orbit)
    const background = ctx.createRadialGradient(384, 240, 10, 384, 240, 460)
    background.addColorStop(0, '#214254')
    background.addColorStop(1, '#06131f')
    ctx.fillStyle = background
    ctx.fillRect(0, 0, 768, 512)
    ctx.save()
    ctx.translate(384, 256)
    ctx.rotate(-.25 + .15 * Math.sin(orbit))
    for (let layer = 0; layer < 3; layer++) {
      const loop = new Path2D()
      for (let i = 0; i <= 160; i++) {
        const a = i * Math.PI / 80
        const wave = Math.sin(3 * a + orbit + layer) * (6 + interference * 36)
        const r = radius + layer * 8 + wave
        loop.lineTo(r * Math.cos(a), r * Math.sin(a) * .8)
      }
      ctx.globalAlpha = opacity * (layer ? .25 : 1)
      line(loop, gold, layer ? 1 : 4, 12)
    }
    ctx.globalAlpha = opacity
    for (let i = 0; i < 3; i++) {
      const a = orbit + i * Math.PI * 2 / 3
      const r = radius + Math.sin(3 * a + orbit) * (6 + interference * 36)
      const bead = new Path2D()
      bead.arc(r * Math.cos(a), r * Math.sin(a) * .8, 5, 0, Math.PI * 2)
      line(bead, gold, 7, 15)
    }
    ctx.restore()
    photo(384 + 102 * interference, 256 + 6 * Math.sin(orbit) - 48 * interference,
      1.18 - .48 * interference, -.1 + .42 * interference)
    if (t > 8.5) {
      ctx.save()
      ctx.translate(-260 + (t - 8.5) * 200, 310)
      ctx.rotate(-.6)
      for (let i = 0; i < 5; i++) {
        const wave = new Path2D()
        wave.arc(0, 0, 104 + i * 36, -.99, .99)
        ctx.globalAlpha = opacity * ease(t, 8.5, 9.2) * (1 - i * .13)
        line(wave, mint, 10 - i, 18)
      }
      ctx.restore()
    }
  }

  return (t) => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.lineCap = 'round'
    if (t < 5.8 || t >= 12.6) {
      everyday(t)
    }
    else if (t < 11.6) {
      abstract(t)
    }
    else {
      everyday(t)
      ctx.save()
      ctx.globalAlpha = 1 - ease(t, 11.6, 12.6)
      abstract(t)
      ctx.restore()
    }
    // Match the phone's last ripple to the first loop.
    if (t >= 5.1 && t < 5.8) {
      ctx.save()
      const progress = ease(t, 5.1, 5.8)
      ctx.beginPath()
      ctx.arc(384, 330, progress * 520, 0, Math.PI * 2)
      ctx.clip()
      abstract(t)
      ctx.restore()
    }
  }
}
