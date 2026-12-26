# paintBrush art guide

Every page is a 400×400 SVG drawn as inner markup in `pages/<age>/<file>.js`:

```js
export default [{ title: 'Cow', art: `…inner SVG…` }, …];
```

The app wraps `art` in `<svg class="art age-<age>" viewBox="0 0 400 400">` with a background rect. `art.css` gives every shape a black round stroke and a white fill.

## Markup rules

- **No `stroke`, `fill`, `style` or `id` attributes.** No text, gradients, scripts or external refs. `transform` is fine. Helper functions at the top of a file are fine, as long as the export is plain strings.
- **Colourable parts:** each one is its own **closed** shape (`path … Z`, `circle`, `ellipse`, `rect`, `polygon`) with no class. Order shapes back to front.
- **Open detail lines** (smiles, fur strokes, veins) use `class="l"`. They are unfilled and ignore taps.
- **Solid black bits** (noses, claws, and markings that are black in real life: zebra stripes, panda patches, penguin backs) use `class="k"`.
- **Always-white bits use `class="w"`**: eye whites, teeth, and things that must stay white. They are not colourable, need no `data-n`, and taps pass through them. Never make an eye white a colourable part (the key has no white, so it would have to be coloured blue or gray).
- **Pupils use `class="k eye"`** (a `circle`). The app makes these googly: they follow the child's finger. Give every character eyes.
- **Colour key: every colourable part carries `data-n="1"` … `data-n="10"`.** This is the designed colour-by-number key, so choose the colour the thing really is (grass 4, sky/water 5 or 6, sun 3, wood 9 …):

  | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  |---|---|---|---|---|---|---|---|---|---|
  | Red | Orange | Yellow | Green | Sky blue | Blue | Purple | Pink | Brown | Gray |

  Use at most **4** different numbers on a 2–3 page, **6** on a 4–6 page, **10** on a 7–9 page. Neighbouring parts should usually differ so the finished picture reads well.
- **Page identity.** Saved colours are keyed by the page's `id` (optional; defaults to its `title`) and each part's position among the *colourable* parts, so adding or removing `l`/`k` detail never disturbs saved work. Reordering or removing colourable parts on a published page blanks it, so only do that for a real redraw. A part can opt into a fixed name with `data-p="name"` (unique within the page) to survive reordering. **When you redraw a published page, add or bump `rev` on it** (`{ title: 'Cow', rev: 2, art: … }`): the app then starts that page with clean colours for children who coloured the old drawing, instead of putting their colours on the wrong parts (their stickers and brush drawing stay).

## Drawing quality: what makes a page "professional"

1. **Draw, don't assemble.** Bodies and limbs are one flowing Bézier silhouette (`C`/`Q`/`S`), not ellipses plus rectangles glued together. Limbs taper and bend at joints. Wings, manes, tails and fins grow out of the body.
2. **One clean outline per part.** Lines must not run through a subject. Background lines (horizon, hills, rainbow, mountains, water) stop at the subject's silhouette: draw the subject on top, and never cross an outline with an `l` line that's meant to sit behind it.
3. **No slivers.** Overlaps must not leave thin wedges or crumbs to colour. If two shapes meet, either share an edge exactly or overlap generously.
4. **Ground bleeds off the page.** Ground, water and hills extend past the canvas: x from -20 to 420, bottom to 420. Never draw a box with visible left, right or bottom edges.
5. **Purposeful scenery.** Use 2–4 background elements that frame the subject. No scattered identical clouds or suns as filler, and no clutter competing with the subject.
6. **Consistent cast.** Animals and toddler objects have friendly faces: round eyes with a `k eye` pupil and a simple smile.
7. **Recognisable at thumbnail size.** The silhouette alone should tell you what it is.
8. **One gag, and it never hides the subject.** A prop must not cover the eyes, muzzle, horn or the silhouette that identifies the subject (no carrot across the whole body, no hat hiding the ears, no bubble over the chest).
9. **Nothing detached.** Every tail, limb, lid, beak, flipper, paw and bow overlaps its parent by a clear margin or shares an edge. Limbs are tapered closed shapes rooted in the body, never tubes looping around a head or prop.
10. **No stray marks.** Delete any open line that is not a mouth, a crease or clearly motion. No lone ticks or dashes near mouths, on the ground or in the sky.
11. **One face per thing.** A vehicle either has a whole face in one spot (eyes and mouth together) or only its driver has one. No faces on background filler (suns, clouds, pots) unless that is the page's subject.
12. **Characters stay on the page.** Only ground, water, hills and buildings bleed off the edge; every character and prop keeps a 10-unit margin. In busy scenes each character shows its whole silhouette against background, not stacked on another.
13. **Vary the jokes.** Tongue-out, winks, party hats and nightcaps are each used on at most one page in three within a file.
14. **Bodies are joined, not pasted.** Every head joins its body through a neck or a shared outline. Every arm starts at a shoulder and ends in a paw or hand on what it holds: never a band across the chest. Every limb is a closed shape (colourable, `k` or `w`), never a bare line with a ball on the end.
15. **Leave something to colour.** When the subject is white or black in real life (penguin, panda, polar bear, snowman, zebra), at least half of the subject's area, or a large garment or prop, must still be colourable.
16. **Each gag once in the book.** Do not reuse a joke another page already has (cat in a box, duck on a whale's spout, roller skates, donuts on horns).
17. **Make it funny.** A page a child laughs at beats a correct one: a giraffe in a scarf, a snail with a racing helmet, a shark at the dentist, a cat stuck in a box. Give characters an expression and something silly to do or wear. Keep it kind: nothing scary, gross or mean.

## Age targets (checked by `node tools/lint.mjs <file>`)

| Age | Line | Parts | Smallest part | Colours | Style |
|---|---|---|---|---|---|
| 2–3 | 6px | 3–10 | ≥ 1200 u² (≈ 35×35) | ≤ 4 | one big chunky subject, 0–2 background shapes |
| 4–6 | 4px | 10–35 | ≥ 180 u² (≈ 13×13) | ≤ 6 | subject + simple setting |
| 7–9 | 2.5px | 35–90 | ≥ 70 u² (≈ 8×8) | ≤ 10 | detailed scene with depth, or a pattern |

`node tools/lint.mjs pages/<age>/<file>.js` must show ✓ for every page: no tiny parts, no fully hidden parts, not over the part limit, every part keyed with `data-n`, and no forbidden markup.

`npm run preview -- <file> <out.png>` renders a grid to eyeball; add `--colors` to see the page filled in with its colour key (parts with no `data-n` show hot pink).
