#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build the Urimor site.

    python3 tools/build.py

Writes the HTML files at the repository root. The HTML is generated, so
edit this script and the two beside it, not the pages.
"""

import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)

import parts            # noqa: E402
import content as C     # noqa: E402
import stages as S      # noqa: E402

W = parts.link


def status(kind, word):
    cls = {"empty": "", "half": " u-status__box--half",
           "full": " u-status__box--full", "now": " u-status__box--now"}[kind]
    return ('<span class="u-status"><span class="u-status__box%s" aria-hidden="true"></span>%s</span>'
            % (cls, word))


def sechead(title, note, level="h2", cls="heading-l"):
    return ('<div class="sechead">'
            '<div class="sechead__title"><%s class="%s">%s</%s></div>'
            '<div class="sechead__note"><p class="body">%s</p></div>'
            '</div>' % (level, cls, title, level, note))


# ——— Shared sections ————————————————————————————————————————

def engines_section(theme=""):
    cards = []
    for e in C.ENGINES:
        items = "".join("<li>%s</li>" % i for i in e["items"])
        cards.append(
            '<article class="engine" data-reveal>'
            '<p class="engine__no">%s</p>'
            '<h3 class="heading-m">%s</h3>'
            '<p class="lead">%s</p>'
            '<p class="body-s u-muted">%s</p>'
            '<ul class="engine__list">%s</ul>'
            '<p>%s</p>'
            '%s'
            '</article>'
            % (e["no"], e["name"], e["lede"], e["body"], items,
               status(*e["status"]), W(e["href"], e["cta"])))
    return """  <section class="section"%s>
    <div class="wrap">
      <div class="grid">
        %s
        <div class="engines">%s</div>
      </div>
    </div>
  </section>
""" % (theme, sechead("What we do",
                      "Two lines of work. One earns today and builds the record; the "
                      "other is the product we are building for the markets where site "
                      "data does not exist."),
       "".join(cards))


def seglist(rows, title, note, theme=""):
    out = []
    for no, name, body, st in rows:
        out.append('<article class="seg" data-reveal>'
                   '<p class="seg__no">%s</p>'
                   '<h3 class="seg__title heading-s">%s</h3>'
                   '<p class="seg__body">%s</p>'
                   '<p class="seg__meta">%s</p>'
                   '</article>' % (no, name, body, status(*st)))
    return """  <section class="section"%s>
    <div class="wrap">
      <div class="grid">
        %s
        <div class="seglist">%s</div>
      </div>
    </div>
  </section>
""" % (theme, sechead(title, note), "".join(out))


def principles_section(theme=' data-theme="dark"'):
    cards = "".join('<div class="principle" data-reveal><h3 class="heading-s">%s</h3><p>%s</p></div>'
                    % (n, b) for n, b in C.PRINCIPLES)
    return """  <section class="slab"%s>
    <div class="wrap">
      <div class="grid">
        %s
        <div class="principles">%s</div>
      </div>
    </div>
  </section>
""" % (theme, sechead("How we build",
                      "Six rules that decide which sites we take and how each one is "
                      "put together."),
       cards)


def stage_section():
    """The five stages, read sideways, over the particle field.

    The ground is black and the drawings are the system's own on-black
    variant, which is what site-life-on-black.svg is for. The field is a
    canvas behind them; the artwork itself is untouched.
    """
    slides = []
    for i, (name, body) in enumerate(S.STAGES, start=1):
        slides.append(
            '<li class="stageslide" data-seq-slide>'
            '<p class="stageslide__no">%02d &mdash; %s</p>'
            '<div class="stageslide__art">%s</div>'
            '<h3 class="heading-m">%s</h3>'
            '<p class="stageslide__body">%s</p>'
            '</li>' % (i, name, S.stage_art(i, "black"), name, body))

    names = "".join('<li data-seq-name>%02d %s</li>' % (i, n)
                    for i, (n, _) in enumerate(S.STAGES, start=1))

    return """  <section class="stageseq slab" data-theme="dark" data-stageseq aria-labelledby="seq-title">
    <div class="stageseq__pin" data-seq-pin>
      <div class="stageseq__stage" data-seq-stage aria-hidden="true">
        <span class="stageseq__cols"></span>
      </div>
      <div class="wrap">
        <div class="grid">
          <div class="stageseq__head">
            <span class="eyebrow">The life of a site</span>
            <h2 class="display-l" id="seq-title">From pit to power</h2>
            <p class="body u-muted">Five stages. The same ground each time, and the same
              question at every step: what is this land going to do next?</p>
          </div>
        </div>
      </div>
      <p class="stageseq__step" aria-hidden="true"><b data-seq-now>01</b><i></i><span>@@N@@</span></p>
      <div class="stageseq__viewport" data-seq-viewport tabindex="0" role="region" aria-label="The five stages of a site, side by side">
        <ol class="stageseq__track" data-seq-track>@@SLIDES@@</ol>
      </div>
      <div class="wrap">
        <div class="grid">
          <div class="stageseq__rail">
            <p class="stageseq__count"><span class="visually-hidden">Stage </span><b data-seq-now>01</b> / @@N@@</p>
            <div class="stageseq__bar"><span class="stageseq__fill" data-seq-fill></span></div>
          </div>
          <ul class="stageseq__names">@@NAMES@@</ul>
          <button class="stageseq__next" type="button" data-seq-next>
            <span class="visually-hidden">Next stage</span>
            <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
              <circle cx="20" cy="20" r="19" fill="none" stroke="currentColor" stroke-width="1"></circle>
              <path d="M13 20h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </section>
""".replace("@@SLIDES@@", "".join(slides)) \
   .replace("@@NAMES@@", names) \
   .replace("@@N@@", "%02d" % len(S.STAGES))


def news_teaser():
    rows = []
    for p in C.POSTS:
        rows.append('<a class="post" href="%s">'
                    '<p class="post__date">%s &middot; %s</p>'
                    '<h3 class="post__title heading-s">%s</h3>'
                    '<p class="post__body">%s</p>'
                    '</a>' % (p["slug"], p["date"], p["kind"], p["title"], p["standfirst"]))
    return """  <section class="section">
    <div class="wrap">
      <div class="grid">
        %s
        <div class="newslist">%s</div>
        <div class="newslist" style="margin-top:var(--space-6)">%s</div>
      </div>
    </div>
  </section>
""" % (sechead("News", "Occasional writing from the founders on solar in Mongolia, mine "
                       "land, and the policy and finance around both."),
       "".join(rows), W("news.html", "Read all news"))


def contact_section():
    return """  <section class="slab" data-theme="dark" id="contact">
    <div class="wrap">
      <div class="grid">
        <div class="contact">
          <div class="contact__copy">
            <span class="eyebrow">Contact</span>
            <h2 class="display-l">Tell us about the site</h2>
            <p class="body u-muted" style="margin-top:var(--space-5)">We work with mining
              operators, industrial and commercial energy buyers, renewable developers and
              development finance institutions. Say what you need and we will come back to you.</p>
            <p style="margin-top:var(--space-6)"><a class="u-btn" href="mailto:@@EMAIL@@">Email us</a></p>
          </div>
          <div class="contact__detail">
            <dl>
              <div class="contact__row"><dt>Email</dt><dd><a class="u-link" href="mailto:@@EMAIL@@">@@EMAIL@@</a></dd></div>
              <div class="contact__row"><dt>Office</dt><dd>Ulaanbaatar, Mongolia</dd></div>
              <div class="contact__row"><dt>Entity</dt><dd>@@LEGAL@@</dd></div>
              <div class="contact__row"><dt>Registered</dt><dd>Mongolia, 2026</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  </section>
"""


def person_card(p, with_bio=True):
    if p.get("photo"):
        media = ('<img src="%s" alt="%s" width="720" height="720" loading="lazy">'
                 % (p["photo"], p["name"]))
    else:
        media = '<span class="person__plate" aria-hidden="true">%s</span>' % p["initials"]
    bio = ('<p class="person__bio">%s</p>' % p["bio"]) if (with_bio and p.get("bio")) else ""
    return ('<article class="person" data-reveal>'
            '<div class="person__photo">%s</div>'
            '<div class="person__body">'
            '<h3 class="heading-s">%s</h3>'
            '<p class="person__role">%s</p>'
            '<p class="person__line">%s</p>'
            '%s</div></article>' % (media, p["name"], p["role"], p["line"], bio))


# ——— Pages ——————————————————————————————————————————————————

def figure(src, alt, w, h, note="", visualisation=False, cutout=False):
    """A photograph from the design system, with its caption.

    The system marks two of its three photographs as computer-made and asks
    that they be labelled, so `visualisation` prints that label rather than
    leaving the reader to guess.
    """
    cls = "figure"
    if cutout:
        cls += " figure--cutout"
    cap = []
    if note:
        cap.append('<span class="figure__note">%s</span>' % note)
    if visualisation:
        cap.append('<span class="figure__flag">Visualisation</span>')
    caption = ('<figcaption class="figure__cap">%s</figcaption>' % "".join(cap)) if cap else ""
    return ('  <figure class="%s" data-reveal>\n'
            '    <img src="%s" alt="%s" width="%d" height="%d" loading="lazy" decoding="async">\n'
            '    %s\n'
            '  </figure>\n' % (cls, src, alt, w, h, caption))


def pagehead(eyebrow, title, lead, extra=""):
    """The opener every inner page uses: words on black, the rise beneath.

    The rise is the system's cover graphic. It is shown whole and pushed
    right, so the climb is never cropped through.
    """
    return """  <section class="hero hero--inner slab" data-theme="dark" data-hero>
    <span class="hero__run" data-run aria-hidden="true"></span>
    <div class="wrap hero__grid">
      <div class="grid">
        <div class="hero__content">
          <span class="eyebrow" data-hero-fade>@@EYEBROW@@</span>
          <h1 class="display-l hero__title" data-hero-title>@@TITLE@@</h1>
          <p class="lead hero__lead u-muted" data-hero-fade>@@LEAD@@</p>
          @@EXTRA@@
        </div>
      </div>
    </div>
    <img class="hero__art" src="brand/rise-on-black.svg" alt="" width="1440" height="800" aria-hidden="true">
  </section>
""".replace("@@EYEBROW@@", eyebrow).replace("@@TITLE@@", title) \
   .replace("@@LEAD@@", lead).replace("@@EXTRA@@", extra)


def page_index():
    body = """  <section class="hero hero--shot slab" data-theme="dark" data-hero>
    <img class="hero__shot" src="media/brand/turbine-dusk.jpg" alt="" width="924" height="1215" aria-hidden="true" fetchpriority="high">
    <span class="hero__run" data-run aria-hidden="true"></span>
    <div class="wrap hero__grid">
      <div class="grid">
        <div class="hero__content">
          <span class="eyebrow" data-hero-fade>@@TAGLINE@@</span>
          <h1 class="display-xl hero__title" data-hero-title>New ways to build clean power</h1>
          <p class="lead hero__lead u-muted" data-hero-fade>We design and build solar and wind on
            land that has already been used: closed mines, farmland, open steppe.</p>
          <div class="hero__actions" data-hero-fade>
            <a class="u-btn" href="services.html">See what we do</a>
            <a class="u-btn u-btn--secondary" href="approach.html">Read our approach</a>
          </div>
        </div>
        <div class="hero__aside" data-hero-fade>
          <p class="hero__tag">Ulaanbaatar, Mongolia</p>
          <p class="body-s u-muted">@@LEGAL@@, registered 2026.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="grid">
        <div class="statement" data-reveal>
          <p class="lead" style="max-width:48ch">Mongolia has 77% of its land degraded, and a
            share of that is mine land whose owner has a legal duty to restore it.</p>
          <p class="body u-muted">That land is cleared, roaded and often already connected to the
            grid. It is the cheapest ground in the country to build on and the hardest to get
            data about. We work on both halves of that problem.</p>
        </div>
      </div>
    </div>
  </section>

@@ENGINES@@
@@SEGMENTS@@
@@PRINCIPLES@@
@@NEWS@@
@@CONTACT@@"""

    body = body.replace("@@ENGINES@@", engines_section())
    body = body.replace("@@SEGMENTS@@", seglist(
        C.SEGMENTS, "Where we build",
        "Four kinds of site. Each one is land that is already doing something, or has "
        "finished doing it.") + figure(
        "media/brand/steppe-solar-wind-cutout.webp",
        "Solar rows and wind turbines standing together on open steppe.",
        1406, 1250,
        note="Solar and wind on open steppe.", visualisation=True, cutout=True))
    body = body.replace("@@PRINCIPLES@@", principles_section())
    body = body.replace("@@NEWS@@", news_teaser())
    body = body.replace("@@CONTACT@@", contact_section())

    return parts.page(
        "index.html",
        "Urimor — Powering green transition",
        "Urimor designs and builds solar and wind on closed mines, farmland and open "
        "steppe in Mongolia, and builds Land Scan, site intelligence for developers in "
        "emerging markets.",
        body, "index.html")


def page_services():
    body = """@@OPENER@@

@@SERVICES@@
@@SEGMENTS@@

  <section class="section">
    <div class="wrap">
      <div class="grid">
        <div class="statement" data-reveal>
          <h2 class="heading-l">@@ADVNAME@@</h2>
          <p class="body u-muted" style="margin-top:var(--space-5)">@@ADVBODY@@</p>
          <p style="margin-top:var(--space-6)">@@ADVLINK@@</p>
        </div>
      </div>
    </div>
  </section>

@@CONTACT@@"""
    body = body.replace("@@OPENER@@", pagehead(
        "Services",
        "What we supply and build",
        "Equipment, installation and the paperwork that gets a project financed. Quoted as a system, not a box of parts."))
    body = body.replace("@@SERVICES@@", seglist(
        C.SERVICES, "Services",
        "Four things you can buy from us today. Everything else on this site is work in "
        "preparation, and is labelled as such.") + figure(
        "media/brand/storage-containers.jpg",
        "Battery storage containers standing beside a row of solar panels.",
        1100, 700,
        note="Battery storage beside the array.", visualisation=True))
    body = body.replace("@@SEGMENTS@@", seglist(
        C.SEGMENTS, "Where we build",
        "Four kinds of site. Each one is land that is already doing something, or has "
        "finished doing it.", theme=' data-theme="dark"'))
    body = body.replace("@@ADVNAME@@", C.ADVISORY["name"])
    body = body.replace("@@ADVBODY@@", C.ADVISORY["body"])
    body = body.replace("@@ADVLINK@@", W("about.html#contact", "Ask about advisory"))
    body = body.replace("@@CONTACT@@", contact_section())

    return parts.page(
        "services.html", "Services — Urimor",
        "Solar panel supply, turnkey installation from 5 to 100 kW, consulting and green "
        "finance, and decarbonization advisory for Mongolian mining companies.",
        body, "services.html")


def page_approach():
    body = """@@OPENER@@

@@SEQ@@

  <section class="section">
    <div class="wrap">
      <div class="grid">
        <div class="statement" data-reveal>
          <p class="caption">The five stages above describe how a site is taken from closure to
            generation. Urimor has no site in generation today; the stages labelled Built and
            Running are the method, not a record.</p>
        </div>
      </div>
    </div>
  </section>

@@PRINCIPLES@@

  <section class="section">
    <div class="wrap">
      <div class="grid">
        @@HEAD@@
        <div class="statement" data-reveal>
          <p class="body">In 2026 we contributed to the feasibility study for a 50 MW
            solar-plus-storage project at Nalaikh, a closed coal mining area near Ulaanbaatar.
            Urimor does not own, operate or hold a contract on that project. We use the study as
            a reference for what a site of that kind takes.</p>
          <p class="body u-muted">Research presented at COP17 from Shanghai Jiao Tong University
            found that arrays on degraded land speed recovery rather than compete with it. At the
            Kubuqi Desert, plant productivity rose by 110 gC/m² and water-use efficiency doubled
            under the panels.</p>
        </div>
      </div>
    </div>
  </section>

@@CONTACT@@"""
    body = body.replace("@@OPENER@@", pagehead(
        "Approach",
        "Land that has already been used",
        "A closed mine is cleared ground with roads and a grid connection on it. That is a head start, and it is why we start there."))
    body = body.replace("@@SEQ@@", stage_section())
    body = body.replace("@@PRINCIPLES@@", principles_section())
    body = body.replace("@@HEAD@@", sechead(
        "What the evidence says",
        "The objection we hear most often is that solar takes land out of restoration. On "
        "degraded ground the measurements say the opposite."))
    body = body.replace("@@CONTACT@@", contact_section())

    return parts.page(
        "approach.html", "Our approach — Urimor",
        "How a closed mine becomes a generating site: five stages from closure to power, "
        "and the six rules that decide which sites we take.",
        body, "approach.html")


def page_land_scan():
    body = """@@OPENER@@

  <section class="section" data-demo-section>
    <div class="wrap">
      <div class="grid">
        <div class="demo">
          <div class="demo__copy" data-reveal>
            <span class="eyebrow">The prototype</span>
            <h2 class="heading-l">What it does today</h2>
            <p class="body u-muted">The working prototype covers depleted mining land in
              Mongolia. It reads a site's coordinates and returns a first pass at solar
              potential, rehabilitation status and the shape of a financial model.</p>
            <p class="body u-muted">Tools like this work in the United States because parcel
              data there is clean. Across Mongolia, Central Asia and Africa that data barely
              exists. Collecting it is the product.</p>
            <p>@@STATUS@@</p>
            <p><a class="u-btn" href="mine-to-value-demo.html">Try our demo</a></p>
          </div>
          <div class="demo__media" data-reveal>
            <video class="demo__video" data-demo-video muted loop playsinline preload="metadata"
                   width="1280" height="720" aria-label="A walk through the prototype interface">
              <source src="media/mine-to-value.mp4" type="video/mp4">
            </video>
            <div class="demo__bar">
              <p class="caption">Screen recording of the prototype. No audio.</p>
              <button class="vidtoggle" type="button" data-video-toggle aria-pressed="false">
                <span data-video-label>Pause video</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

@@ROADMAP@@
@@CONTACT@@"""
    body = body.replace("@@OPENER@@", pagehead(
        "Land Scan",
        "Weeks of screening, done in hours",
        "Enter a site. Get back its resource, its land status, its distance to the grid and a first financial model.",
        "<p style=\"margin-top:var(--space-7)\"><a class=\"u-btn\" href=\"mine-to-value-demo.html\">Try our demo</a></p>"))
    body = body.replace("@@STATUS@@", status("now", "In development"))
    body = body.replace("@@ROADMAP@@", seglist(
        [("01", "Discovery",
          "Interviews with project developers across Mongolia, emerging-market "
          "development and the multilateral network, plus a clickable prototype.",
          ("now", "Under way")),
         ("02", "Working product",
          "A working version covering Mongolia, built with a data and technology "
          "partner.", ("empty", "Next")),
         ("03", "Paid pilots",
          "Pilots with developers who screen sites for a living, in the markets where "
          "the data gap is widest.", ("empty", "Planned"))],
        "Where it goes",
        "Land Scan is in development and is not for sale yet. This is the order we are "
        "building it in.", theme=' data-theme="dark"'))
    body = body.replace("@@CONTACT@@", contact_section())

    return parts.page(
        "land-scan.html", "Land Scan — Urimor",
        "Land Scan gives project developers the site intelligence that developers in "
        "richer markets take for granted. Try the working prototype.",
        body, "land-scan.html")


def page_team():
    cards = "".join(person_card(p) for p in C.FOUNDERS + C.TEAM)
    body = """@@OPENER@@

  <section class="section">
    <div class="wrap">
      <div class="grid">
        <div class="teamgrid">@@CARDS@@</div>
      </div>
    </div>
  </section>

@@TRACKHEAD@@
@@CONTACT@@"""
    body = body.replace("@@OPENER@@", pagehead(
        "Team",
        "Two founders and four heads",
        "Both founders are full time on Urimor. The rest of the team covers sustainability, partnerships, business development and how the product is used."))
    body = body.replace("@@CARDS@@", cards)
    body = body.replace("@@TRACKHEAD@@", """  <section class="slab" data-theme="dark">
    <div class="wrap">
      <div class="grid">
        <div class="statement" data-reveal>
          <h2 class="heading-l">Working with us</h2>
          <p class="body u-muted" style="margin-top:var(--space-5)">We are a small company and we
            hire rarely. If you work on mine closure, site data or cold-climate construction and
            you want to talk, write to us.</p>
          <p style="margin-top:var(--space-6)">@@L@@</p>
        </div>
      </div>
    </div>
  </section>
""".replace("@@L@@", W("about.html#contact", "Get in touch")))
    body = body.replace("@@CONTACT@@", contact_section())

    return parts.page(
        "team.html", "Team — Urimor",
        "The people at Urimor: co-founders Anu Ganbold and Naranzaya Batsaikhan, and the "
        "four heads of sustainability, human-centered solutions, partnerships and business "
        "development.",
        body, "team.html")


def page_about():
    items = []
    for year, title, points in C.TRACK:
        li = "".join("<li>%s</li>" % p for p in points)
        items.append('<li class="track__item" data-reveal>'
                     '<p class="track__year">%s</p>'
                     '<div><h3 class="heading-s">%s</h3><ul class="track__list">%s</ul></div>'
                     '</li>' % (year, title, li))

    body = """@@OPENER@@

  <section class="section">
    <div class="wrap">
      <div class="grid">
        <div class="statement" data-reveal>
          <p class="lead" style="max-width:48ch">We have access to markets that Western capital
            and technology firms cannot easily reach, and the network to finance what we build
            there.</p>
          <p class="body u-muted">Mongolia is where we prove the work. The equipment comes from
            China, through a supply corridor one of our founders has run for three years. What we
            add is how a project is put together: which site, which second use for the land, and
            which documents a credit committee will read.</p>
          <p class="body u-muted">We are the visible Mongolian sponsor on every project we take
            on.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="slab" data-theme="dark">
    <div class="wrap">
      <div class="grid">
        @@THEAD@@
        <ol class="track">@@ITEMS@@</ol>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="grid">
        @@PHEAD@@
        <div class="statement" data-reveal>
          <p class="body">Our co-founders lead the company; four colleagues cover
            sustainability, partnerships, business development and how the product is used.</p>
          <p style="margin-top:var(--space-5)">@@TLINK@@</p>
        </div>
      </div>
    </div>
  </section>

@@CONTACT@@"""
    body = body.replace("@@OPENER@@", pagehead(
        "About",
        "A Mongolian company",
        "@@LEGAL@@ was registered in Mongolia in 2026. Two founders, full time, building clean power on land nobody else wants."))
    body = body.replace("@@THEAD@@", sechead(
        "Track record",
        "What the founders have done, in order. Appointments and contributions, not "
        "projects we own."))
    body = body.replace("@@ITEMS@@", "".join(items))
    body = body.replace("@@PHEAD@@", sechead("Team", "Six people, in Ulaanbaatar and abroad."))
    body = body.replace("@@TLINK@@", W("team.html", "Meet the team"))
    body = body.replace("@@CONTACT@@", contact_section())

    return parts.page(
        "about.html", "About — Urimor",
        "Urimor Terra Development LLC, registered in Mongolia in 2026. Who we are, what "
        "the founders have done, and how to reach us.",
        body, "about.html")


def page_news():
    article = open(os.path.join(HERE, "article_cop17.html"), encoding="utf-8").read()
    body = """@@OPENER@@

  <section class="section">
    <div class="wrap">
      <div class="grid">
        <article class="article" id="cop17">
          <p class="caption">August 2026 &middot; Conference note &middot; Naranzaya Batsaikhan,
            Co-founder</p>
          <h2 class="heading-l" style="margin-top:var(--space-4)">Notes from COP17: what
            Ulaanbaatar means for mine land and solar</h2>
          <p class="lead" style="max-width:none">I spent UNCCD COP17 in the blue zone. Three
            things came up in almost every session I attended, and all three matter to the work
            we are doing.</p>
          @@ARTICLE@@
          <hr class="rule" style="margin-top:var(--space-8)">
          <p class="body-s u-muted">If you hold a closed or depleted mine site, or you are
            assessing solar for an industrial site in Mongolia, we are happy to talk it through.</p>
          <p>@@L@@</p>
        </article>
      </div>
    </div>
  </section>

@@CONTACT@@"""
    body = body.replace("@@OPENER@@", pagehead(
        "News",
        "News and notes",
        "Occasional writing from the founders on solar in Mongolia, mine land, and the policy and finance around both."))
    body = body.replace("@@ARTICLE@@", article)
    body = body.replace("@@L@@", W("about.html#contact", "Contact us"))
    body = body.replace("@@CONTACT@@", contact_section())

    return parts.page(
        "news.html", "News — Urimor",
        "Notes from the founders: UNCCD COP17 in Ulaanbaatar, climate finance for land "
        "restoration, and what mine-to-solar means in practice.",
        body, "about.html")


def page_demo():
    body = """  <section class="section">
    <div class="wrap">
      <div class="grid">
        <div class="statement">
          <span class="eyebrow">Land Scan</span>
          <h1 class="heading-l">Mine-to-Value prototype</h1>
          <p class="body u-muted" style="margin-top:var(--space-4)">An early working prototype.
            It covers depleted mining land in Mongolia and is not a finished product.</p>
        </div>
        <div style="grid-column:1 / -1;margin-top:var(--space-6)">
          <div class="demo__bar" style="margin-bottom:var(--space-3)">
            <p class="caption">If the prototype does not load below, open it in its own tab.</p>
            <a class="u-btn u-btn--small u-btn--secondary" href="https://iceelyn.github.io/mine-to-value-demo-v1/"
               target="_blank" rel="noopener noreferrer">Open in a new tab</a>
          </div>
          <div class="demo__frame">
            <iframe data-demo-frame src="https://iceelyn.github.io/mine-to-value-demo-v1/"
                    title="Mine-to-Value prototype" loading="lazy"
                    referrerpolicy="no-referrer-when-downgrade"></iframe>
          </div>
          <div class="u-card" data-demo-fallback hidden style="margin-top:var(--space-5)">
            <div class="u-card__body">
              <h2 class="heading-s">The prototype did not load here</h2>
              <p class="body-s u-muted">It may decline to be shown inside another page. Open it
                directly instead.</p>
              <a class="u-link" href="https://iceelyn.github.io/mine-to-value-demo-v1/"
                 target="_blank" rel="noopener noreferrer">Open the prototype@@ARROW@@</a>
            </div>
          </div>
          <p class="caption" style="margin-top:var(--space-5)">
            <a class="u-link" href="land-scan.html">Back to Land Scan</a>
          </p>
        </div>
      </div>
    </div>
  </section>
"""
    body = body.replace("@@ARROW@@", parts.ARROW)
    return parts.page(
        "mine-to-value-demo.html", "Mine-to-Value prototype — Urimor",
        "The working Land Scan prototype: enter a site on depleted mining land in Mongolia "
        "and get back its solar potential and rehabilitation status.",
        body, "land-scan.html", entry="src/js/demo.js")


PAGES = {
    "index.html": page_index,
    "services.html": page_services,
    "approach.html": page_approach,
    "land-scan.html": page_land_scan,
    "team.html": page_team,
    "about.html": page_about,
    "news.html": page_news,
    "mine-to-value-demo.html": page_demo,
}


def main():
    for name, fn in PAGES.items():
        html = fn()
        with open(os.path.join(ROOT, name), "w", encoding="utf-8") as f:
            f.write(html)
        print("%-28s %6d bytes" % (name, len(html)))


if __name__ == "__main__":
    main()
