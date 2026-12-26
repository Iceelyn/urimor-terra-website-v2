# -*- coding: utf-8 -*-
"""Shared page furniture: head, header, footer, and small helpers.

Placeholders are @@TOKEN@@ rather than %s, because the markup contains
literal percent signs.
"""

SITE = "Urimor"
LEGAL = "Urimor Terra Development LLC"
TAGLINE = "Powering green transition"
EMAILS = ["anu@urimor.mn", "naranzaya@urimor.mn"]
ADDRESS = "Diplomat Office 300<br>Ulaanbaatar, Mongolia"
MAILTO = "mailto:%s?subject=Inquiry" % ",".join(EMAILS)

# Five links and one action, which is what the Header component allows.
NAV = [
    ("services.html", "Services"),
    ("approach.html", "Approach"),
    ("land-scan.html", "Land Scan"),
    ("team.html", "Team"),
    ("about.html", "About"),
]

ARROW = ('<svg class="u-arrow" viewBox="0 0 18 12" aria-hidden="true">'
         '<path d="M0 6h16M11 1l5 5-5 5"/></svg>')


def link(href, text):
    return '<a class="u-link" href="%s">%s%s</a>' % (href, text, ARROW)


HEAD = """<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>@@TITLE@@</title>
  <meta name="description" content="@@DESC@@">
  <meta name="theme-color" content="#0a0a0a">
  <meta name="color-scheme" content="light">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Urimor">
  <meta property="og:title" content="@@TITLE@@">
  <meta property="og:description" content="@@DESC@@">
  <meta property="og:image" content="brand/og.png">
  <meta name="twitter:card" content="summary_large_image">

  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="canonical" href="https://urimor.mn/@@PATH@@">
  <script>document.documentElement.classList.remove('no-js');document.documentElement.classList.add('js');</script>
  <script type="module" crossorigin src="@@ENTRY@@"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
"""


def header(current):
    items = []
    for href, label in NAV:
        cur = ' aria-current="page"' if href == current else ""
        items.append('<a href="%s"%s>%s</a>' % (href, cur, label))
    return """  <header class="u-header" data-theme="dark">
    <a class="u-header__home" href="index.html" aria-label="Urimor — home">
      @@LOGO@@
    </a>
    <button class="burger" type="button" data-burger aria-expanded="false" aria-controls="sitenav" aria-label="Menu"><span></span></button>
    <nav class="u-header__nav" id="sitenav" data-nav aria-label="Main">
      @@ITEMS@@
      <a class="u-btn u-btn--small u-header__action" href="@@INQUIRE@@">Contact us</a>
    </nav>
  </header>
""".replace("@@ITEMS@@", "\n      ".join(items)).replace("@@LOGO@@", LOGO_INLINE)


# Two files rather than one tinted file: external <use> and mask-image both
# have gaps, and an <img> always renders. Black for white grounds, white for
# black ones, which is the rule the system states.
LOGO_INLINE = ('<img class="u-header__logo" src="brand/urimor-logo-white.svg" '
               'alt="Urimor" width="439" height="56">')

# The footer sits on black, so the white lockup, and it is wide enough
# there to carry the tagline: the system sets that threshold at 240px.
FOOTER_LOGO = ('<img class="footer__logo" src="brand/urimor-logo-tagline-white.svg" '
               'alt="Urimor \u2014 Powering green transition" width="669" height="62">')


FOOTER = """  <footer class="footer" data-theme="dark" id="footer">
    <div class="wrap">
      <div class="grid footer__grid">
        <div class="footer__brand">
          @@FOOTERLOGO@@
        </div>
        <nav class="footer__col" aria-label="Pages">
          <h2>Pages</h2>
          <a href="index.html">Home</a>
          <a href="services.html">Services</a>
          <a href="approach.html">Approach</a>
          <a href="land-scan.html">Land Scan</a>
        </nav>
        <nav class="footer__col" aria-label="Company">
          <h2>Company</h2>
          <a href="about.html">About</a>
          <a href="team.html">Team</a>
          <a href="news.html">News</a>
        </nav>
        <div class="footer__col">
          <h2>Office</h2>
          <p class="body-s">@@LEGAL@@<br>@@ADDRESS@@</p>
          @@EMAILS@@
        </div>
        <div class="footer__base">
          <span>&copy; <span data-year>2026</span> @@LEGAL@@</span>
          <span>Registered in Mongolia</span>
        </div>
      </div>
    </div>
  </footer>
</body>
</html>
"""


def page(path, title, desc, body, current, entry="src/js/main.js"):
    out = HEAD
    out = out.replace("@@TITLE@@", title).replace("@@DESC@@", desc)
    out = out.replace("@@PATH@@", "" if path == "index.html" else path)
    out = out.replace("@@ENTRY@@", entry)
    out += header(current)
    out += '  <main id="main">\n' + body + "  </main>\n"
    out += FOOTER
    out = out.replace("@@FOOTERLOGO@@", FOOTER_LOGO)
    out = out.replace("@@TAGLINE@@", TAGLINE).replace("@@LEGAL@@", LEGAL).replace("@@ADDRESS@@", ADDRESS)
    out = out.replace("@@MAILTO@@", MAILTO).replace("@@EMAILS@@", "\n          ".join(
        '<a class="u-link" href="mailto:%s">%s</a>' % (e, e) for e in EMAILS))
    # Pages with the inquiry band go to their own; the rest go to About's.
    out = out.replace("@@INQUIRE@@", "#inquiry" if 'id="inquiry"' in body else "about.html#inquiry")
    return out
