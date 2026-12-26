# -*- coding: utf-8 -*-
"""The five stages of a site.

The drawing is NOT redrawn here. The design system ships it as one asset,
`assets/Pattern/site-life-on-{white,black}.svg`: the same pit drawn five
times in a 960x116 strip, five <g transform="translate(N 0)"> frames of
160 wide. This module reads that file and lifts each frame out whole, so
what the page shows is the system's own artwork, element for element.

The system's rule for its assets is "copy, never approximate", and this is
how that rule is kept while still showing one stage at a time.
"""

import os
import re

ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                      os.pardir, "public", "brand")

FRAME_W = 160
FRAME_H = 116

def _frames(variant):
    """Return the five frames' inner markup, in order."""
    path = os.path.join(ASSETS, "site-life-on-%s.svg" % variant)
    with open(path, encoding="utf-8") as f:
        src = f.read()

    # Each stage is one top-level <g transform="translate(X 0)">...</g>.
    out = []
    for m in re.finditer(r'<g transform="translate\((\d+) 0\)">(.*?)</g>', src):
        out.append((int(m.group(1)), m.group(2)))
    out.sort(key=lambda p: p[0])
    if len(out) != 5:
        raise SystemExit("site-life-on-%s.svg: expected 5 frames, found %d"
                         % (variant, len(out)))
    return [inner for _, inner in out]


def stage_art(n, variant="white"):
    """n is 1..5. Returns one <svg> holding that stage, unchanged.

    Nothing inside is altered: the reveal is a wipe of the frame itself,
    done in CSS on the element around this <svg>, so the artwork needs no
    hooks and keeps the system's geometry and colours exactly.
    """
    inner = _frames(variant)[n - 1]
    return ('<svg viewBox="0 0 %d %d" role="img" aria-label="%s" '
            'preserveAspectRatio="xMidYMid meet">%s</svg>'
            % (FRAME_W, FRAME_H, LABELS[n - 1], inner))


LABELS = [
    "A closed pit, cut in steps, with nothing on it.",
    "The same pit under a survey line, each step measured.",
    "The pit with panel outlines set out on four of its steps.",
    "The pit with panels built on posts across four steps.",
    "The pit filled back to grade, carrying turbines and new growth.",
]

STAGES = [
    ("Closed", "Mining stops and the pit stays as it was cut. The steps, the "
               "haul road and the grid connection are all still there, and so "
               "is the owner's duty to put the land back."),
    ("Surveyed", "We measure the site before we commit to it: sun and wind, "
                 "slope and bench height, land status, how far the grid is and "
                 "what the ground is made of."),
    ("Designed", "Panels are laid out on the benches that face the sun, sized "
                 "to the grid connection the mine already has. Storage and wind "
                 "are added where the numbers carry them."),
    ("Built", "Foundations go on the benches, not on fresh ground. Equipment is "
              "specified for \u221240\u00b0C because that is what a Mongolian "
              "winter does to a cheaper bill of materials."),
    ("Running", "The site sells power, and the restoration obligation is "
                "discharged by the same work that produces it. Ground cover "
                "returns under and between the rows."),
]


if __name__ == "__main__":
    for i in range(1, 6):
        art = stage_art(i)
        print("%d  %4d bytes  %s" % (i, len(art), LABELS[i - 1]))
