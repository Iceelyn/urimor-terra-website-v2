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
