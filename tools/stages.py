# -*- coding: utf-8 -*-
"""The five stages of a site, drawn in line.

The geometry is the design system's own, taken from the Pattern group's
site-life drawing: the same stepped pit, the same panel and turbine
glyphs, at the same scale. Nothing here is redrawn by eye.
"""

# Cropped to where the drawing actually lives (the survey marks at y=26
# down to a little under the pit floor), so the art is not mostly empty.
VIEWBOX = "0 22 160 84"

# The pit, as a stroked profile rather than a filled silhouette.
PIT = "M0 50H12V66H40V82H66V98H94V82H120V66H148V50H160"

# The restored grade: the same pit, closed back to the plateau.
GRADE = "M12 50H148V66H120V82H94V98H66V82H40V66H12Z"

# Step surfaces, left to right: (centre x, ground y).
STEPS = [(26, 66), (53, 82), (107, 82), (134, 66)]

# Turbine and tuft positions once the land is back to grade.
TURBINES = [(42, 50), (80, 50), (118, 50)]
TUFTS = [9, 22, 61, 99, 138, 151]


def panel(cx, gy, solid):
    """A panel on its post. Offsets are the system's, to one decimal."""
    pts = " ".join(
        "%.1f,%.1f" % (cx + dx, gy + dy)
        for dx, dy in ((-10.5, -4.3), (8.9, -14.6), (10.5, -11.5), (-8.9, -1.2))
    )
    cls = "sl-blue-solid" if solid else "sl-blue"
    post = ('<path class="sl-line sl-pop" d="M%.1f %dV%.1f"/>' % (cx, gy, gy - 7.9)) if solid else ""
    return post + '<polygon class="%s sl-pop" points="%s"/>' % (cls, pts)


def turbine(cx, gy):
    pts = " ".join(
        "%.1f,%.1f" % (cx + dx, gy + dy)
        for dx, dy in ((-12.5, -5.1), (10.5, -17.3), (12.5, -13.6), (-10.5, -1.4))
    )
    return ('<path class="sl-line sl-pop" d="M%d %dV%.1f"/>' % (cx, gy, gy - 9.4)
            + '<polygon class="sl-blue-solid sl-pop" points="%s"/>' % pts)


def tuft(cx, gy=50):
    return ('<path class="sl-line sl-pop" d="M%d %dV%d M%d %dV%.1f M%d %dV%.1f"/>'
            % (cx, gy, gy - 11, cx + 4, gy, gy - 6.6, cx - 4, gy, gy - 6.6))


def _svg(inner, label):
    return ('<svg viewBox="%s" role="img" aria-label="%s">%s</svg>'
            % (VIEWBOX, label, inner))


def stage_art(n):
    """n is 1..5."""
    pit = '<path class="sl-line sl-draw" d="%s"/>' % PIT

    if n == 1:
        return _svg(pit, "A closed pit, cut in steps, with nothing on it.")

    if n == 2:
        survey = ['<path class="sl-line sl-thin sl-pop" d="M12 30H148"/>']
        for cx, gy in [(26, 66), (53, 82), (80, 98), (107, 82), (134, 66)]:
            survey.append('<path class="sl-line sl-thin sl-pop" d="M%d 30V%.1f"/>' % (cx, gy - 3))
            survey.append('<rect class="sl-fill sl-pop" x="%d" y="26" width="8" height="8"/>' % (cx - 4))
        return _svg(pit + "".join(survey), "The same pit under a survey line, each step measured.")

    if n == 3:
        return _svg(pit + "".join(panel(cx, gy, False) for cx, gy in STEPS),
                    "The pit with panel outlines set out on four of its steps.")

    if n == 4:
        return _svg(pit + "".join(panel(cx, gy, True) for cx, gy in STEPS),
                    "The pit with panels built on posts across four steps.")

    grade = '<path class="sl-fill sl-pop" d="%s"/>' % GRADE
    parts = [grade, pit]
    parts += [turbine(cx, gy) for cx, gy in TURBINES]
    parts += [panel(cx, 50, True) for cx in (26, 134)]
    parts += [tuft(cx) for cx in TUFTS]
    return _svg("".join(parts),
                "The pit filled back to grade, carrying turbines, panels and new growth.")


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
              "specified for −40°C because that is what a Mongolian winter does "
              "to a cheaper bill of materials."),
    ("Running", "The site sells power, and the restoration obligation is "
                "discharged by the same work that produces it. Ground cover "
                "returns under and between the rows."),
]
