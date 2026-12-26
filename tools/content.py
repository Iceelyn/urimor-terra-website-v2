# -*- coding: utf-8 -*-
"""The words.

What stays off this site: capital figures and raise plans, internal
targets and the scorecard, the risk register, named partners with
nothing signed, entities that exist only on paper, and anything about
where money is raised. Every Nalaikh mention carries the line that
Urimor does not own or operate it.
"""

ENGINES = [
    dict(
        no="01",
        name="Clean energy infrastructure",
        lede="We design and build renewable energy where land, power demand and finance meet.",
        body=("Closed mines, farmland, open steppe and data centres. The equipment is "
              "the same equipment anyone can buy. What we do is put each project "
              "together so it stands up: the site, the connection, the second use of "
              "the land, and the money."),
        items=["Equipment supply as an authorised distributor",
               "Turnkey systems from 5 to 100 kW",
               "Pilot site development with partners"],
        href="services.html",
        cta="See what we supply",
        status=("full", "Trading"),
    ),
    dict(
        no="02",
        name="Land Scan",
        lede="Site intelligence for developers working where the land data does not exist.",
        body=("Enter a site and get back its solar and wind resource, land and "
              "rehabilitation status, grid distance and a first financial model. "
              "Tools like this work in the United States because parcel data there is "
              "clean. Across Mongolia, Central Asia and Africa it barely exists."),
        items=["Weeks of site screening, done in hours",
               "Mongolia first, depleted mine land as the first dataset",
               "In development through 2027"],
        href="land-scan.html",
        cta="See the prototype",
        status=("now", "In development"),
    ),
]

ADVISORY = dict(
    name="Decarbonization advisory",
    body=("Greenhouse gas inventories, decarbonization roadmaps and Green Taxonomy "
          "alignment for Mongolian mining companies. A small line of work, and the "
          "one that most often starts a conversation about a site."),
)

SEGMENTS = [
    ("01", "Closed and depleted mines",
     "Solar and storage on rehabilitated mine land, with land restoration as a paid "
     "service. The ground is already cleared, the roads are already cut and the grid "
     "connection is already built.",
     ("half", "Shortlisting")),
    ("02", "Agrivoltaics",
     "Solar over crops, greenhouses and grazing land. The panels shade the ground "
     "and the ground keeps earning.",
     ("half", "In preparation")),
    ("03", "Open and degraded land",
     "Degraded or idle land turned into solar and wind sites, screened with Land Scan "
     "before anyone commits to it.",
     ("empty", "Planned")),
    ("04", "Data centres",
     "Data centres run on on-site solar, wind and storage, using the Mongolian climate "
     "for cooling.",
     ("empty", "Concept")),
]

PRINCIPLES = [
    ("Data-led site selection",
     "Every site is screened and sized before we commit: resource, land status, grid "
     "access, carbon revenue."),
    ("Dual-use land",
     "Panels and turbines share the land with a second use. Crops and grazing under "
     "the arrays, restored ground at closed mines, compute at data centres."),
    ("Hybrid by design",
     "Solar, wind and battery storage combined on one site, so output holds through "
     "Mongolian winters and nights."),
    ("Stacked revenue",
     "Power sales plus carbon credits, land restoration, farm output or compute "
     "hosting. That is what makes a smaller project bankable."),
    ("Built for −40°C",
     "Cold-climate equipment and cold-climate design as standard, proven in Mongolia "
     "and then taken to markets like it."),
    ("Modular builds",
     "Standard, repeatable building blocks copied from site to site, which cuts "
     "design time and cost."),
]

SERVICES = [
    ("01", "Solar panel supply",
     "Panels, inverters, mounting, battery storage and EV charging, imported through "
     "our own supply corridor into Mongolia. We quote the system, not the box.",
     ("full", "Available now")),
    ("02", "Installation",
     "Turnkey systems from 5 to 100 kW for commercial and industrial sites. The "
     "people who quote the job are the people who run it.",
     ("full", "Available now")),
    ("03", "Consulting and green finance",
     "Feasibility, site assessment and the documentation a lender or a development "
     "finance institution will actually read.",
     ("full", "Available now")),
    ("04", "Decarbonization advisory",
     "Greenhouse gas inventories, decarbonization roadmaps and Green Taxonomy "
     "alignment for mining companies.",
     ("now", "Taking clients")),
]

FOUNDERS = [
    dict(
        photo="media/team/anu-ganbold.jpg", initials="AG",
        name="Anu Ganbold", role="Chief Executive Officer, Co-founder",
        line="Sales and supply",
        bio=("Anu runs sales, sourcing and customer relationships. She spent two years "
             "in business development in Mongolia's mining sector and three years "
             "importing drilling equipment across the China&ndash;Mongolia border. She "
             "attended the Tsinghua Youth Dialogue 2026 and the Student Energy Summit "
             "in the UAE."),
    ),
    dict(
        photo="media/team/naranzaya-batsaikhan.jpg", initials="NB",
        name="Naranzaya Batsaikhan", role="Chief Technology Officer, Co-founder",
        line="Technology and partnerships",
        bio=("Naranzaya runs our software work and our institutional contacts. She is "
             "Head of IT at Khurungiin Unelgeenii Tuv, sits on the UNICEF Generation "
             "Unlimited Global Leadership Council, and was a UNFCCC COP28 youth "
             "negotiator. She is finishing a BSc in Software Development at the "
             "National University of Mongolia."),
    ),
]

# Names, titles and institutions are confirmed. Biographies are not written
# yet, so these cards carry no bio paragraph until one is supplied.
TEAM = [
    dict(photo="media/team/zico-chan.jpg", initials="ZC",
         name="Zico Chan", role="Head of Sustainability",
         line="University of Cambridge", bio=""),
    dict(photo="media/team/enkhzaya-ganzorig.jpg", initials="EG",
         name="Enkhzaya Ganzorig", role="Head of Human-Centered Solutions",
         line="University College London", bio=""),
    dict(photo="media/team/alex-lew.jpg", initials="AL",
         name="Alex Lew", role="Head of Partnerships",
         line="McCain Institute", bio=""),
    dict(photo="media/team/mohamedin-hussein.jpg", initials="MH",
         name="Mohamedin Hussein", role="Head of Business Development",
         line="University of Science and Technology Beijing", bio=""),
]

TRACK = [
    ("2023", "First multilateral appointments", [
        "Both founders join UNYAP Mongolia, the UN Youth Advisory Panel.",
        "Naranzaya is selected as a UNFCCC COP28 youth negotiator through the Climate "
        "Youth Negotiator Programme.",
        "Anu attends the Student Energy Summit in the UAE.",
    ]),
    ("2024", "Published research and policy roles", [
        "Both contribute to a Columbia SIPA report on advancing Mongolia&rsquo;s "
        "transition to renewable energy.",
        "Anu is selected as an East Asian YPAT member.",
        "Naranzaya is selected as a Global YPAT member.",
    ]),
    ("2025", "International platforms", [
        "Pitched at Civil Society Week in Bangkok.",
        "Finalists in Hack the Future: Young Leaders for Asia.",
        "Naranzaya joins the UNICEF Generation Unlimited Global Leadership Council.",
    ]),
    ("2026", "Company founded and trading", [
        "Urimor Terra Development LLC is registered in Mongolia and both founders move "
        "to it full time.",
        "Completed the AI Ventures Accelerator, run by Technovation with Generation "
        "Unlimited.",
        "Contributed to the Nalaikh 50 MW solar-plus-storage feasibility study. Urimor "
        "does not own, operate or hold a contract on that project.",
        "Attended UNCCD COP17 in Ulaanbaatar.",
        "Business development visit to Shanghai to establish module supply.",
    ]),
]

POSTS = [
    dict(
        slug="news.html#cop17",
        date="August 2026",
        kind="Conference note",
        title="Notes from COP17: what Ulaanbaatar means for mine land and solar",
        standfirst=("Naranzaya spent UNCCD COP17 in the blue zone. Three things came up "
                    "in almost every session, and all three matter to this work."),
    ),
]
