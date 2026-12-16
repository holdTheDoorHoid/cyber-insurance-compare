// Make simple text PDFs (answer sheets, broker packet) with pdf-lib's built-in Helvetica.
// Runs entirely in memory: no fonts or images are fetched.
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { toWinAnsi } from './fill'

export type Block =
  | { kind: 'h1'; text: string }
  | { kind: 'h2'; text: string }
  | { kind: 'p'; text: string; muted?: boolean; size?: number }
  /** A numbered line: the form's question number, our wording, and the answer. */
  | { kind: 'row'; n: string; label: string; answer: string; missing?: boolean; note?: string }
  | { kind: 'box'; text: string }

const W = 612, H = 792, M = 54

export async function makeTextPdf(title: string, blocks: Block[], footer: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.setTitle(toWinAnsi(title))
  doc.setProducer('Cyber Cover Compare (made in your browser)')
  doc.setCreator('Cyber Cover Compare')
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const pages: PDFPage[] = []
  let page!: PDFPage
  let y = 0
  const newPage = () => { page = doc.addPage([W, H]); pages.push(page); y = H - M }
  newPage()

  const wrap = (text: string, f: PDFFont, size: number, width: number): string[] => {
    const lines: string[] = []
    for (const para of toWinAnsi(text).split('\n')) {
      let line = ''
      for (const word of para.split(/ +/)) {
        const t = line ? line + ' ' + word : word
        if (f.widthOfTextAtSize(t, size) <= width) { line = t; continue }
        if (line) lines.push(line)
        // A single word longer than the line: hard-break it.
        let w = word
        while (f.widthOfTextAtSize(w, size) > width && w.length > 1) {
          let i = w.length
          while (i > 1 && f.widthOfTextAtSize(w.slice(0, i), size) > width) i--
          lines.push(w.slice(0, i)); w = w.slice(i)
        }
        line = w
      }
      lines.push(line)
    }
    return lines
  }
  const ensure = (h: number) => { if (y - h < M + 24) newPage() }
  const draw = (lines: string[], x: number, f: PDFFont, size: number, color = rgb(0, 0, 0)) => {
    const lh = size * 1.3
    for (const l of lines) { ensure(lh); page.drawText(l, { x, y: y - size, size, font: f, color }); y -= lh }
  }
  const grey = rgb(0.35, 0.35, 0.35)
  const red = rgb(0.6, 0.1, 0.1)

  for (const b of blocks) {
    switch (b.kind) {
      case 'h1': ensure(40); draw(wrap(b.text, bold, 17, W - 2 * M), M, bold, 17); y -= 6; break
      case 'h2': ensure(50); y -= 8; draw(wrap(b.text, bold, 12.5, W - 2 * M), M, bold, 12.5)
        page.drawLine({ start: { x: M, y: y + 2 }, end: { x: W - M, y: y + 2 }, thickness: 0.6, color: grey }); y -= 6; break
      case 'p': { const s = b.size ?? 10; draw(wrap(b.text, font, s, W - 2 * M), M, font, s, b.muted ? grey : rgb(0, 0, 0)); y -= 4; break }
      case 'box': {
        const lines = wrap(b.text, font, 9.5, W - 2 * M - 16)
        const h = lines.length * 9.5 * 1.3 + 12
        ensure(Math.min(h, 200))
        const top = y
        y -= 6
        draw(lines, M + 8, font, 9.5)
        page.drawRectangle({ x: M, y: y - 4, width: W - 2 * M, height: top - y + 4, borderColor: grey, borderWidth: 0.8 })
        y -= 12
        break
      }
      case 'row': {
        const nW = 46, x2 = M + nW, width = W - M - x2
        const label = wrap(b.label, bold, 9.5, width)
        const ans = wrap(b.missing ? 'Not answered yet' : b.answer, font, 10, width - 10)
        const note = b.note ? wrap(b.note, font, 8.5, width) : []
        ensure((label.length + Math.min(ans.length, 3)) * 13 + 6)
        page.drawText(toWinAnsi(b.n).slice(0, 9), { x: M, y: y - 9.5, size: 9.5, font: bold, color: grey })
        draw(label, x2, bold, 9.5)
        if (note.length) draw(note, x2, font, 8.5, grey)
        draw(ans, x2 + 10, font, 10, b.missing ? red : rgb(0, 0, 0))
        y -= 6
        break
      }
    }
  }
  pages.forEach((p, i) => {
    p.drawText(toWinAnsi(`${footer}   Page ${i + 1} of ${pages.length}`), { x: M, y: 28, size: 7.5, font, color: grey })
  })
  return doc.save()
}
