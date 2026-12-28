# Ishaan Agarwal's portfolio

Personal portfolio site built with React 19 and Vite.
Live at: https://agarwal-ishaan.github.io/ishaan_agarwal_portfolio/

## Development

```bash
npm install
npm run dev        # local dev server
npm run build      # production build to dist/
npm run preview    # serve the production build locally
npm run deploy     # build + publish to GitHub Pages (gh-pages branch)
```

## Changing things

- The big scenes: `src/content/chapters.js`. Projects and skills: `src/content/site.js`.
- The shapes the points make: `src/lib/shapes.js`. The words that reorder the scenes: `src/lib/match.js`.
- Resume: replace `public/IshaanAgarwal.pdf` and keep the site in step with it.
- Articles: see `writing/README.md`. Drafts live in `drafts/`, which git ignores and the build leaves out.

## Visitor analytics

The site includes a [GoatCounter](https://www.goatcounter.com) snippet — free,
privacy-friendly (no cookies, GDPR-safe, no consent banner needed).

To activate it:

1. Sign up at https://www.goatcounter.com/signup with the site code **`ishaan-agarwal`**
   (must match the code in `index.html`; if you pick a different code, update the
   `data-goatcounter` URL there).
2. Deploy the site (`npm run deploy`).
3. View your visitor dashboard at https://ishaan-agarwal.goatcounter.com — it shows
   visits, referrers, countries, browsers, and screen sizes.

### Custom events

Besides page views, the site reports these actions (they appear in the
dashboard as event paths, via `src/lib/track.js`):

| Event path        | Fired when                                  |
|-------------------|---------------------------------------------|
| `resume-download` | Resume downloaded (top of page or footer)    |
| `resume-open`     | Resume opened from the menu                 |
| `code-*`, `report-*`, `slides-*` | A project link is clicked    |
| `research-*`      | Research report, poster or code is opened   |
| `watch-the-demo-studio` | The Prompt Driven Studio demo link is clicked |
| `hi-*` | A link made for a company is opened, such as `hi-stripe` for `?hi=Stripe` |
| `hiring-for` | Someone uses "What are you hiring for?" (what they typed is never sent) |
| `google-play-studio` | The Google Play link is clicked |
| `click-email`, `click-linkedin`, `click-github` | A contact link is clicked |
| `/no-js`          | Visit from a browser with JavaScript off     |

## SEO / discoverability

- Meta description, Open Graph and Twitter Card tags, and JSON-LD `Person`
  structured data live in `index.html`.
- `public/robots.txt` is served as it is. The build writes `sitemap.xml` and gives each published article its own page.
- After deploying, submit the sitemap once at
  https://search.google.com/search-console (add the property
  `https://agarwal-ishaan.github.io/ishaan_agarwal_portfolio/`) so Google indexes
  the site quickly. Also paste the site URL into the LinkedIn Post Inspector
  (https://www.linkedin.com/post-inspector/) to refresh the link preview card.

## Greeting a company

Add `?hi=Stripe` to the site's address and the points spell "Hi Stripe" before they turn into the name. Use `+` for a space, as in `?hi=Scale+AI`. Names can be up to 24 letters, numbers, spaces and `. & ' -`. Anything else shows the normal site.
