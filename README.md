# Marketplace safety readiness board

A no-login, browser-based Kanban case study for product-safety readiness on a German e-commerce marketplace. The static board opens directly in a browser and uses no backend, credentials, or external API calls.

**Board URL:** https://buildforequality.github.io/germany-marketplace-safety-kanban/

The repository owner must enable GitHub Pages with the GitHub Actions source before this URL is available.

![Marketplace safety readiness board](screenshots/board.png)

## Case scope

The starter workflow is informed by Article 22 of the EU General Product Safety Regulation (GPSR), Regulation (EU) 2023/988. It provides example work for mapping product-safety contact points and reporting processes, checking relevant online listing information, and preparing notice and authority-order handling. In particular, Article 22(7) specifies action without undue delay and no later than three working days for certain notices, while Article 22(8) specifies compliance with authority orders without undue delay and no later than two working days.

Official source: [Regulation (EU) 2023/988, EUR-Lex](https://eur-lex.europa.eu/eli/reg/2023/988/oj/eng).

This is an educational case study, not legal advice. It does not evaluate or make claims about any real marketplace's compliance. Applicable duties depend on the facts and should be confirmed with qualified counsel.

## Use the board

- Open the live URL; no account or sign-in is needed.
- Drag cards between Backlog, Validate, Ready, In progress, Pilot, Measuring, and Done. The “Move to” control is an accessible alternative to dragging.
- Add work from the top button or a column's `+`; edit and delete from each card.
- Search by title, description, or tag. Use “Restore starter board” to discard local edits and reload the example cards.

Operational baselines are explicitly **unknown/to be measured**. The starter cards do not invent response-time metrics, volumes, or company performance.

## Local saving limitation

Edits are stored in `localStorage` in the current browser on the current device. They are not uploaded or shared with other visitors and do not synchronize across browsers or devices. Clearing browser site data removes those edits.

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deployment

`.github/workflows/pages.yml` publishes the repository root to GitHub Pages on pushes to `main` and on manual workflow dispatch. In repository settings, enable Pages and choose **GitHub Actions** as the build and deployment source. The workflow cannot publish until Pages is enabled.
