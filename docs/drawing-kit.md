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
| `units/` | the models of the researched units, one file for each game or faction (see below) |
| `forms.js` | shapes for such models: hulls through slices, wings, bent blades, balls and rings, sails you can see through |
| `frames.js` | what carries such a model: people, legs, tracks, wheels, rotors |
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
6. A part or a body for a rolled card copies no design from a game, a film or a toy: learn from real machines. A researched unit in the library is the opposite: it stays close to its source (see "A model of one real unit").

## A model of one real unit

Every researched unit in the library has a model of its own in `units/`. On 30 December 2026 Mustafa saw five different ships drawn as the same body, and set the rule: "They need to look as or at least be close to the source of inspiration ... Stay close to the source of inspiration where we got it from ... if there's overlap between one unit and another unit, just make them look distinct ... You don't have to copy it one-on-one, but you can at least like try to keep it close as possible."

1. **Look first.** Find pictures of the real unit (its wiki pages, from more sides) before you draw. Never draw from a guess. If no good picture exists, say so.
2. **Whoever knows the game names it at once.** Get the outline right first, then the two or three parts everybody remembers, then the colours of the real unit. The size of the parts to each other counts more than small details.
3. **Draw it anew.** Our own pen, our own simpler shapes and the look of the app: chunky, flat paint, ink lines. No textures, no emblems of the game, no copied mesh, no picture in the repository.
4. **No two alike.** Next to every other unit of its game it is clear which is which, by outline and not only by colour.
5. **Nothing made up.** Do not add a gun, a wheel or a wing that the real one does not have.

A model is an entry by the unit's id:

```js
models['sc2.terran.marine'] = {
  paint: { main, frame, trim, panel, metal, rubber, glow, accent, ink, glass },  // its own ten colours
  build(rig, u) { ...; rig.main = { ...gun, mouth: [[x, y, z]] }; return { tur } },
}
```

- `rig.add(tag, joint, k => { ... })` draws a piece on a joint (`rig.node(parent, [x, y, z], [rx, ry, rz])`). Tags: `body`, `turret`, `main` (the gun), `secondary`, `drive` (what moves it). `tur` is the joint that turns to the target.
- A unit with a gun sets `rig.main`: the result of `rig.add('main', ...)` with `mouth`, the places where its barrels end in that piece's own frame. `k.moving('recoil', [x, y, z], fn)` holds what jumps back at a shot.
- What flies hangs on `afloat(rig, height, bob, speed)`. What walks uses `walk`, people `trooper`, vehicles `tracks` and `wheels`: all in `frames.js`, each with its own looks. `sc2-terran-ground.js` has an example of a soldier, a tank and a buggy; `dow1.js` and `pa.js` of beasts and machines with limbs; `sc2-protoss.js` of ships.
- `k.clear(fn, { cells, full })` makes glass, shields and energy that you can see through.
- A living body is a `form` with plates on it (`beasts.js`; `sc2-zerg.js` has horns, sacs, bands of shell and flaps of skin). List its points from back to front, or from top to bottom: then `v = 0` is the upper or the front side. The other way round, plates land underneath.
- `lathe` needs a profile that runs upwards, or its faces turn inside out. `glow` is always mixed with white, so a red lamp comes out pink: paint a red part with another colour slot.
- A person cut off by the camera on `sheet.html` is only too near: use a larger picture, not `zoom` above 1.3.
- Stay under about 25,000 triangles; a person needs 7,000 to 13,000.
- `units/index.js` brings a file in when the first unit of it is pictured. A new game needs a line there.

## The real things of a war

The realism section shows real tanks, vehicles, guns and soldiers (`data/realism.json`: by country, family and variant). Mustafa asked for it on 31 December 2026: "very cool looking, accurate ww2 tanks/vehicles/units", with the variants "organized properly and grouped together". Their models are in `units/ww2/`, one file for a family or for a few small ones, and `units/ww2/index.js` says which file holds which family.

1. **Draw the real thing, never the one of a game.** Work from museum photos, walk-arounds and old plans. A game's own model, picture or texture is not a source, so these models are free of any game's rights.
2. **True size and true proportions.** One metre is 1.7 units, for every one of them: a man of 1.75 m is 3 high, a Tiger is 10.7 long without its gun and 6 wide. Keep each main size within 5% of the figure in `facts`. Only small things may be a little thicker than real, so that they stay visible: a barrel up to a third, a machine gun up to a half.
3. **A variant is its own model.** What sets it apart from its nearest relative (`look`) is the first thing to get right: another turret, gun, hull front, wheel, track or frame. Variants of a family share the code of what they really have in common, and only that.
4. **Colours by army.** `paint` holds the usual colours; `paints: { dak: { main, panel } }` what differs for another army that uses it (us, uk, ca, su, de, dak for the desert, it, fr). Camouflage is large, clear patches in `panel` and `trim`, not noise.
5. **Marks** come from `marks.js`: `mark(k, u.army, r)`. A German one wears the plain black and white cross only. No swastika, no SS sign, no death's head, on nothing, not even hinted at.

```js
models['de-tiger-1-early'] = { family: 'de-tiger', real: true, paint: { ... }, paints: { dak: { ... } }, build(rig, u) { ... } }
```

## How to look at your work

Run `npm run app` and open `sheet.html` on the address it gives. The page takes a list of units and shows a row for each:

`sheet.html?v=front,side,top&w=520&h=430&u=[{"side":"allied","plan":"hull-turret","base":"tracks","size":"medium","main":"cannon","parts":[{"at":"roof","draw":"minitur","barrel":"mg"}]}]`

A unit with `"model": "<its id in the library>"` shows its own model. Views: `front`, `back`, `side`, `low`, `top`. `zoom=1.4` comes closer. Judge the outline first, then the middle shapes, then the details. Look for parts that float, holes, faces that are inside out, and black smears.

## The test range

The range is 3D too (`src/app/field/`): `range.ts` in `drawing/` plays, `field.ts` draws. A place and a shot use the same pen, ink and paint as a unit.

| File | What |
|---|---|
| `field/field.ts` | the picture: camera, units, what lies on the ground |
| `field/actor.ts` | how a unit leans, steps, kicks and falls to pieces |
| `field/place.ts`, `kit/lands.js`, `kit/land-*.js` | the ground, walls, trees and crates of each side |
| `field/blast.ts` | what a look of a weapon is (`Look`), and parts that more looks use |
| `field/looks-*.ts` | the look of each weapon family, by its id in `data/vocab` |
| `field/volley.ts` | one shot of the main gun on the table, for the Fire button |
| `field/sparks.ts` | draws all that flies: `solid`, `strip`, `mark` for one picture, `add` and `burst` for what flies on by itself |
| `kit/shots.js`, `kit/blaze.js` | the small shapes, and the materials for shots, marks and ground |

**A place** (`land-soviet.js` is the example). The range is 267 by 174 units; the camera looks down at about 57 degrees from +z, so what is high hides what is behind it. Walls stay below 4.6. Everything on the range is quieter than the unit: fewer details, no large bright spots, and never the main colour of the side on a large surface. Trees and crates stand there many times: keep each below about 1,500 corners.

**A shot.** Everything lasts a moment, and there can be forty at once. So:

1. One clear shape for each moment: flash, shot, trail, hit, blast. It must read in a tenth of a second, from far above.
2. Few large bits, not many small ones. A flash is 3 to 8 bits, a hit 3 to 8, a large blast at most 40. Bits smaller than .25 are only dirt.
3. The colour says the family. A lit middle (`shine: 1`, nearly white), the family's colour around it, a dark ink line around that.
4. Fast in, slow out: largest at once, then it shrinks. Nothing fades by getting see-through: bits get smaller, and rings on the ground get thinner.
5. A blast of radius `r` shows how far it reaches: that is where it hurts.
6. No shaking picture and no full-screen flash. Mustafa does not want a restless picture.

**To look:** `npm run app`, then `field.html?side=allied&fam=cannon&main=cannon&at=.04,.12,.3,.6`. It shows the moments after the trigger is pulled, side by side. `fam` is the family, `main` the picture of the gun, `far` the distance to the target (300; blades need 90), `zoom` how close, `low=1` the lower camera, `still=1` no targets, `x`, `y` and `a` where it stands, `way` how it fires (`single`, `stream`, `burst`, `cone`, `arc`, `ring`, `clip`, `guided`, `charge`, `melee`). `src/app/field/look.ts` lists the rest.
