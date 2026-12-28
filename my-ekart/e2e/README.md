# My-Ekart end-to-end tests

Playwright tests of the storefront: a production build, a real browser, the mock backend. Phase 18 of _React: Scratch to Enterprise_.

```bash
npm install
npx playwright install chromium   # once; or set CHROME_PATH to an installed Chrome
npm test                          # builds and starts the storefront on :3100, then runs everything
npm run test:ui                   # watch mode with the time-travel UI
npm run report                    # the last HTML report
npx playwright show-trace test-results/<test>/trace.zip
```

| Folder / file          | What                                                                       |
| ---------------------- | -------------------------------------------------------------------------- |
| `playwright.config.ts` | Projects (setup, desktop Chrome, Pixel 7 for `@smoke`), web server, traces |
| `pages/`               | Page objects: header, catalogue, product, cart, sign-in                    |
| `tests/fixtures.ts`    | Page-object fixtures, `expectAccessible()` (axe, WCAG 2.2 AA)              |
| `tests/auth.setup.ts`  | Signs in once and saves the session in `.auth/` for signed-in tests        |
| `tests/*.spec.ts`      | Catalogue, cart, account, progressive enhancement, SEO, accessibility      |

CI (`.github/workflows/my-ekart.yml`) builds the storefront first, so `CI=true` only starts it.
