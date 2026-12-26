# tools/

**The HTML at the repository root is generated. Do not edit it by hand** —
`python3 tools/build.py` overwrites every page.

| file | what it holds |
|---|---|
| `build.py` | the page assembler; run it to rebuild all eight pages |
| `parts.py` | head, header, footer, nav — the furniture every page shares |
| `content.py` | the words: services, segments, principles, people, track record |
| `stages.py` | the five stage drawings, built from the design system's own geometry |
| `article_cop17.html` | the COP17 note, kept as prose because it is prose |

## Why

An earlier version of this site was also generated, but by scripts that
lived outside the repository. The container was reclaimed and they went
with it, leaving the built HTML as the only source. These scripts are
committed so that cannot happen twice.

## Workflow

```sh
python3 tools/build.py   # regenerate the HTML
npm run build            # bundle with Vite into dist/
npm run preview          # look at it
```

Changing a person's title, a service, or a stage caption means editing
`content.py` or `stages.py` and re-running the first command.

## Where the drawings come from

`stages.py` does not draw the five stages. It reads
`public/brand/site-life-on-white.svg` — the design system's own asset, a
960x116 strip of five frames — and lifts each `<g transform="translate(N 0)">`
out whole. The output is byte-identical to the system's artwork.

Every file in `public/brand/` and `public/media/brand/` was downloaded from
the design system and checked against its recorded sha256. Do not redraw or
regenerate them: the system's rule is "copy assets, never approximate them".
The two computer-made photographs must carry a "Visualisation" label
wherever they appear; `figure()` in `build.py` prints it.
