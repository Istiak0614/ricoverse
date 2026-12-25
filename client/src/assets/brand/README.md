# Brand files

Drop the RICOVERSE logo here and it appears across the site automatically (header, footer,
sign-in page, admin sidebar). No code changes are needed; restart `npm run dev` if it doesn't show.

| File                                     | Used on                                    | Notes                                                                                  |
| ---------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------- |
| `logo.svg` (or `logo.png` / `logo.webp`) | Light backgrounds: header, footer, sign-in | **Required** to replace the text wordmark                                              |
| `logo-light.svg` (or `.png` / `.webp`)   | Dark backgrounds: admin sidebar            | Optional. Without it, `logo` is turned white automatically (fine for one-colour logos) |

Tips:

- **SVG is best**: sharp on every screen and usually under 10 KB.
- A PNG should be at least **400 px wide** with a **transparent background**.
- The logo is shown **32 px tall** in the header (28 px on phones), so a wide horizontal logo works best.
  Trim empty space around it.
- Browser tab icon: replace `client/public/favicon.svg` with a square version of the logo
  (keep the same file name, or update the `<link rel="icon">` line in `client/index.html`).
