# Playwright + TypeScript Automation Framework

End-to-end test automation framework for **https://www.saucedemo.com/**, built with
**TypeScript** and **Playwright Test**, using **Page Object Model (POM)**.

It covers all six SauceDemo users:

| User | Behavior |
|---|---|
| `standard_user` | Fully functional baseline |
| `locked_out_user` | Login is blocked with an error |
| `problem_user` | UI bugs (e.g. broken/duplicated product images) |
| `performance_glitch_user` | Functionally fine, noticeably slower |
| `error_user` | Prone to intermittent functional errors |
| `visual_user` | Functionally fine, has visual/layout regressions |

All users share the password `secret_sauce`.


## Setup

```bash
npm install
npx playwright install        # downloads the Chromium/Firefox/WebKit browser binaries
```

## Running tests

```bash
npm test                  # run the full suite on Chromium, Firefox, and WebKit
npm run test:headed       # run with a visible browser
npm run test:ui           # interactive Playwright UI mode
npm run test:chromium     # Chromium only
npm run test:login        # just the login suite
npm run test:e2e          # just the E2E purchase-flow suite
npm run report            # open the last HTML report
npm run typecheck         # TypeScript type-check only, no test run
```