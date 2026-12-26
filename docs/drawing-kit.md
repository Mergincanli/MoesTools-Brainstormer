# How to draw a part for Unit Forge

The app's units are 3D models made in code (`src/app/kit/`), painted flat, with a smooth shade, soft shadows and steady ink lines. Mustafa chose this look on 26 December 2026: "The rest of the style can exactly stay as it is." He ruled out four things: an outline that wobbles, comic dots, an icon behind the unit, and anything that moves while nothing happens.

You only make shapes. The ink (`ink.js`) and the paint (`paint.js`) do the rest.

## Where things are

| File | What |
|---|---|
| `shape.js` | the pen, `Kit`: every shape comes from it |
| `rig.js` | the places of a unit where parts hang |
| `unit.js` | puts a unit together from what the generator says |
| `tank.js`, `tanks2.js`, `carriers.js`, `walkers.js`, `air.js`, `people.js`, `beasts.js`, `bodies4.js` | bodies, and what they move on |
| `weapons.js`, `weapons-kinetic.js`, `weapons-energy.js`, `weapons-rare.js` | guns, by the `draw` name in `data/workshop/words.json` |
| `parts.js`, `parts-gear.js`, `parts-beast.js` | extra parts, by the `draw` name in `data/workshop/parts.json` |
| `soles.js` | what a walker wears on its feet |
| `sheet.js` | a sheet to judge your work (see below) |

A new part in the workshop needs a drawing with the same name: `tests/app-kit.test.mjs` fails until it has one.

## The pen

- Y is up and +Z is forward. A medium hull is about 8 wide, 12 long and 5.5 high with its turret. A person is about 3 high. Nothing goes below y = 0.
- Shapes: `k.loft` (stacked outlines: hulls, turrets, anything sloped), `k.plate` (an outline with thickness), `k.box`, `k.lathe` (turned: barrels, wheels, domes), `k.rod`, `k.tube` (cables, rails), `k.bolts`, `k.grille`, `k.strokes`.
- Placing: `k.at(x, y, z, fn, [rx, ry, rz], scale)`, `k.mirror(fn)`, `k.around(n, fn)`, `k.one(fn)` (many shapes with no lines between them), `k.moving('recoil' | 'spin', pivot, fn)`.
- Surfaces: `main` (the colour of the side), `frame` (dark structure), `trim` (accent), `panel` (second colour), `metal`, `rubber`, `glow` (lit), `accent` (pale), `ink` (black: holes and slots), `glass`.
- Every shape gets a line around it by itself. **The line fits the shape:** a large plate gets the bold line, a small gun or a wheel hub a thinner and lighter one, so its colour stays visible. Mustafa asked for this on 26 December 2026. The kit measures each shape by itself (the middle one of its three sizes, so a long barrel counts as thin), and `ink.js` compares that with the size of the picture.
- Many tiny shapes side by side still become busy: put them in `k.one`, or make them larger. Details under 0.12 disappear.
- `hi: true` on a ring of a loft (`hi: [n]` on a lathe) is the worn, bright edge. Use it on the top edge of every large shape.

## What good looks like

1. One to three large shapes make the outline, six to nine middle ones say what it is, and the small ones tell the story. Leave half of every large surface empty.
2. Chunky, as a good toy: barrels almost twice too thick, big muzzles, big wheels, no thin sticks.
3. Slopes, tapers and overlaps. A plain box is a mistake. Parts sit in rings and brackets: they never float.
4. It reads from above (the game's view) and from the front corner (the app's view). Judge both.
5. The sides differ in shape, not only in paint:
   - **Soviets:** cast and riveted. Shield outlines, bowls, overlapping slabs, short fat barrels, gold rims, drums and stacks in pairs.
   - **Allies:** machined and swept. Circles, wedges, panels that end in feather cuts, long square barrels with slots, a yellow eye, thin gaps.
   - **Empire:** folded and lacquered. Hexagons, a narrow waist, petal plates, layered skirts, slim barrels, cream panels in purple frames, one red focal part, a tall crest.
6. Copy no design from a game, a film or a toy. Learn from real machines.

## How to look at your work

Run `npm run app` and open `sheet.html` on the address it gives. The page takes a list of units and shows a row for each:

`sheet.html?v=front,side,top&w=520&h=430&u=[{"side":"allied","plan":"hull-turret","base":"tracks","size":"medium","main":"cannon","parts":[{"at":"roof","draw":"minitur","barrel":"mg"}]}]`

Views: `front`, `back`, `side`, `low`, `top`. `zoom=1.4` comes closer. Judge the outline first, then the middle shapes, then the details. Look for parts that float, holes, faces that are inside out, and black smears.
