// A sign for each kind of ability, on the library's cards.
const PATH: Record<string, string> = {
  support: 'M19 6h10v13h13v10H29v13H19V29H6V19h13z',
  defence: 'M24 4l17 6v13c0 11-7 17-17 21C14 40 7 34 7 23V10z',
  control: 'M16 4h16l12 12v16L32 44H16L4 32V16zM12 20v8h24v-8z',
  area: 'M24 4a20 20 0 110 40 20 20 0 010-40zm0 6a14 14 0 100 28 14 14 0 000-28zM24 17a7 7 0 110 14 7 7 0 010-14z',
  'transport-garrison': 'M4 12h40v24H4zM10 18v12h7V18zm10 0v12h7V18zm11 0v12h7V18z',
  mobility: 'M6 8h9l14 16-14 16H6l13-16zM22 8h9l14 16-14 16h-9l13-16z',
  infiltration: 'M22 4h22v40H22v-9h13V13H22zM4 20h15v-9l13 13-13 13v-9H4z',
  'weapon-behaviour': 'M21 2h6v6a17 17 0 0113 13h6v6h-6a17 17 0 01-13 13v6h-6v-6A17 17 0 018 27H2v-6h6A17 17 0 0121 8zm3 12a10 10 0 100 20 10 10 0 000-20zm0 6a4 4 0 110 8 4 4 0 010-8z',
  'stealth-deception': 'M2 24C8 14 15 10 24 10s16 4 22 14c-6 10-13 14-22 14S8 34 2 24zm22-8a8 8 0 100 16 8 8 0 000-16zM8 40L38 4l4 4L12 44z',
  summon: 'M24 4a8 8 0 110 16 8 8 0 010-16zM11 27a8 8 0 110 16 8 8 0 010-16zM37 27a8 8 0 110 16 8 8 0 010-16z',
  conversion: 'M4 12h26V4l14 12-14 12v-8H4zM44 36H18v8L4 32l14-12v8h26z',
  'mode-change': 'M4 4h22v22H4zM30 16h14v28H16V30h6v8h16V22h-8z',
  progression: 'M4 32h11v12H4zM18 20h11v24H18zM32 6h11v38H32z',
}
export const Glyph = ({ kind }: { kind: string }) => (
  <span class="glyph"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill-rule="evenodd" d={PATH[kind] ?? PATH.area ?? ''} /></svg></span>
)
