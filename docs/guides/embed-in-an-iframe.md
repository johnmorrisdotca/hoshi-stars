---
title: Embed a chart in an iframe
section: how-to
order: 14
description: Put a sky chart on a page where you cannot run scripts, using the embed page, and see what each part of its address does.
---

[日本語](ja/embed-in-an-iframe.md)

For a page where you cannot run your own scripts (a blog, a wiki, a CMS), the demo site has `embed.html`, which draws the chart described by its address and nothing else.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Hoshi Stars in an iframe</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/embed.html?proj=stereographic&ra=84&dec=0&zoom=1.5&mag=5&layers=lines,names&c=Ori"
      title="A chart of the sky around Orion"
      width="480"
      height="360"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

The chart fills the frame and draws again when the frame is resized. It fetches nothing but its own files.

Readers can move around: drag to turn the sky; pinch, or use Ctrl or Command with the wheel, to zoom; press `+`, `-`, the arrow keys or `0` with the frame focused; or use the three buttons (zoom in, zoom out, back to the start). At the opening view the wheel on its own scrolls the surrounding page; once zoomed in, it moves the sky. As the reader moves, the page writes the view (`ra`, `dec`, `zoom`) back into its own address. Zoom runs from 0.1 (the whole sky, small) to 8000 (about 3 arc-minutes across, where the smallest object with a picture, the Ring Nebula, fills more than half of the frame's shorter side). Over a deep-sky picture it stops earlier, at one picture pixel per screen pixel, so a picture is never enlarged beyond its resolution. The chart is always a night sky, in both light and dark themes.

## The address

| Part | Meaning |
|---|---|
| `proj` | One of `stereographic`, `orthographic`, `gnomonic`, `equidistant`, `equirectangular`, `mollweide`, `hammer`. |
| `ra`, `dec`, `zoom` | The centre of the view, in degrees, and the zoom (0.1 to 8000). If omitted, the view is Orion (`ra=84`, `dec=0`), about 90 degrees wide, or 60 when the frame is under 600 pixels wide. |
| `mag` | The faintest magnitude shown, 2 to 6. |
| `layers` | A comma-separated list of `milky` (the Milky Way), `lines`, `boundaries`, `names`, `deep` (Messier objects) and `grid`, or `none`. The default is `milky,lines,names,grid`. |
| `lang` | `ja` for constellation names in Japanese. |
| `c` | A constellation (`Ori`) to highlight, with its boundary. |

The demo's "Put it in your page" panel writes this address for the chart you are looking at, with the iframe tag.

## When not to use it

You cannot style the inside of an iframe from outside, and it costs an extra request. If you can run scripts, [draw the chart yourself](sky-charts.md): it takes a few lines and loads no extra page.
