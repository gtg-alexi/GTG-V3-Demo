# Green Thumb Market Sprites

Pixel art for the "Your Garden, Your Way" flow: 38 crop sprites, the farmstand kit, the basket, and the five zinnia stages for the Experience Level slider. Everything follows the Green Thumb Grub sprite style: top-left lighting, Dirt (#4a3834) outlines, brand greens plus produce accent colours.

Open `index.html` to see everything working together.

## What's inside

```
green-thumb-sprites/
  index.html                  working demo: market, basket, experience slider
  css/green-thumb-market.css  drop-in styles for stands, cards, basket, zinnia
  fonts/silkscreen.woff       pixel font for the stand signs (SIL Open Font License)
  assets/
    crops/svg/*.svg           38 crops, 32x32 grid  <- use these on the site
    crops/png/1x|2x|4x/       same art as PNG (32, 64, 128 px)
    experience/svg|png/       zinnia-1-seed ... zinnia-5-bloom, 32x48 grid
    basket/svg|png/           basket (whole), basket-back, basket-front
    farmstand/                stand kit pieces (1x, plus @4x previews)
    sheets/                   crops-sheet.png (+ @4x) and crops-sheet.json map
```

File names match the labels on the What to Grow page, in lowercase with hyphens: `swiss-chard`, `green-beans`, `bee-balm`.

## Using it in Replit

1. Upload the whole `green-thumb-sprites` folder into your Repl. If your app has a `public/` or `static/` folder, put it there.
2. Link the stylesheet in your page's `<head>`:
   ```html
   <link rel="stylesheet" href="green-thumb-sprites/css/green-thumb-market.css">
   ```
3. Use the snippets below. The paths inside the CSS are relative, so keep the folder structure intact.

### A farmstand

Set `--gt-cols` to the number of crops in the stall, up to a maximum of 3. Extra crops wrap onto new rows, and the stand grows automatically.

```html
<section class="gt-stand" style="--gt-cols: 3">
  <div class="gt-stand__canopy"></div>
  <div class="gt-stand__sign">Root vegetables</div>
  <div class="gt-stand__grid">
    <button class="gt-card" data-crop="carrots">
      <img src="green-thumb-sprites/assets/crops/svg/carrots.svg" alt=""><span>Carrots</span>
    </button>
    <!-- more cards -->
  </div>
  <div class="gt-stand__shelf"></div>
</section>
```

The sign text is live HTML, so you can rename a category by editing the text. Add the class `is-picked` to a card to show its selected state.

### The basket

The basket is two layers. Picked crops go in `.gt-basket__items`, which sits between the layers, so the crops look like they are sitting inside.

```html
<div class="gt-basket">
  <img class="gt-basket__layer gt-basket__back"  src="green-thumb-sprites/assets/basket/svg/basket-back.svg"  alt="">
  <div class="gt-basket__items"><!-- add <img src=".../crops/svg/carrots.svg"> here --></div>
  <img class="gt-basket__layer gt-basket__front" src="green-thumb-sprites/assets/basket/svg/basket-front.svg" alt="Your basket">
</div>
```

If you only need a static picture, use `basket.svg`.

### Experience zinnia

Swap the image source when the slider moves (see the script at the bottom of `index.html`):

| Slider | File |
|---|---|
| 1 | `zinnia-1-seed.svg` |
| 2 | `zinnia-2-sprout.svg` |
| 3 | `zinnia-3-seedling.svg` |
| 4 | `zinnia-4-bud.svg` |
| 5 | `zinnia-5-bloom.svg` |

```html
<img class="gt-zinnia" src="green-thumb-sprites/assets/experience/svg/zinnia-1-seed.svg" alt="">
```

The level names for steps 2 to 4 in the demo are placeholders. Replace them with your own wording.

## Sizing

- `--gt-s` sets the pixel scale for stands and cards. The default is 2. Use whole numbers (2, 3, 4) to keep edges crisp.
- `--b` sets the basket scale. The default is 4, which makes it 192 px.
- `--zs` sets the zinnia scale. The default is 4, which makes it 128 x 192 px.
- Card labels use your site font (Montserrat). To change it, set `--gt-label-font`.

## Which format to use

- **SVG (recommended):** these files stay sharp at any size and are tiny. Use them everywhere on the site.
- **PNG 1x/2x/4x:** use these for social posts, slides or design tools.
- **Sprite sheet + JSON:** use these if you ever move to a canvas or game-style setup. Each crop sits on a 32 px tile, and its x/y position is listed in the JSON.

When showing a PNG larger than its native size, add `image-rendering: pixelated` so the pixels stay sharp.

## Adding crops later

Every crop sits on the same 32x32 grid with the same lighting, outline and colour rules. A new variety drops into any stand card without layout changes.
