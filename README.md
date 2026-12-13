# JasonLends.com redesign

Modernized static redesign for [jasonlends.com](https://jasonlends.com/) — Jason Finn, VP of Residential Mortgage Lending at Key Mortgage Services, Chicago. Live preview: https://chicagojason.github.io/jasonlends/

Multi-page static site: homepage, blog index, category pages, one page per article at its original WordPress slug, plus About/Apply/Calculator/Privacy and other standalone pages. All internal links are relative, so the same files work on GitHub Pages (subpath) and on the production domain.

## Updating content

Ask Muse: "add an article about X" or "update the article on Y". Muse pulls the current WordPress export, rebuilds with `build_site.py` (kept with the redesign working files), pushes, and verifies the live Pages build. Article source of truth until cutover is WordPress; after cutover, articles are edited as static pages here.

## Included

- Hero with lending states (Illinois · Florida · Michigan · Indiana · Wisconsin), Schedule/Apply CTAs, career stats (450+ individuals & families helped, more than $100M in loans closed)
- Soft-credit-pull preapproval answer near the CTAs and in the FAQ
- Buy / Refinance / Invest paths and loan programs
- Quick mortgage estimator plus collapsible HousingBrief power calculator
- 72 articles with search/topic filtering on the homepage and full article pages
- Calendly booking in a pop-over modal on every Schedule/consult link
- Newsletter form (first name + email) posting to the Mailchimp "Jason Finn Mortgage Lending" audience
- Footer with Jason Finn Mortgage Lending + Key Mortgage logos, Facebook/Instagram/LinkedIn, contact details, NMLS/state licensing, full compliance disclaimer, and copyright

## Before production launch

- Point the domain / decide hosting, redirects, and analytics carryover.
- Confirm the compliance footer against Key Mortgage's current required text.

## Photo credits

- About photo background: Chicago River / State Street Bridge / Marina City by Jonathan Castellon via Unsplash.
