import { toPng } from 'html-to-image'

export async function exportPNG(node, filename = 'tierlist') {
  const url = await toPng(node, { pixelRatio: 2, cacheBust: true, backgroundColor: '#e9edf5' })
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename.replace(/\s+/g, '-').toLowerCase()}.png`
  a.click()
}
