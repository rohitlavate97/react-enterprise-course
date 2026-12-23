# MUI lab (Phase 14)

NeoBank's account cards, a sortable transactions table and the transfer dialog,
built with **Material UI 9** instead of Tailwind, to compare the two approaches.
It is a separate project on purpose: never mix MUI and Tailwind in one app.

```bash
npm ci
npm run dev     # http://localhost:5176
npm run check   # type-check, format, tests
npm run build
```

Static sample data only: the comparison is about UI building blocks, theming
(light/dark with CSS variables) and bundle cost, not data fetching.
