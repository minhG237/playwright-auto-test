# DemoQA Practice Form: Playwright test automation

Automated UI tests for the practice form at <https://demoqa.com/automation-practice-form>, written with Playwright and TypeScript.

## 1. Overview and what is covered

The two scenarios from the assignment, plus a small set of clearly separated extras:

|                        | Scenario                                                                                                                                                                       | Where                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| **TC-01 (required)**   | **Happy flow**: fill in every field (including picture, date of birth, subjects, hobbies, state and city), submit, check the confirmation dialog and every value in its table. | `practice-form-submit.spec.ts`                |
| **TC-02 (required)**   | **Unhappy flow**: fill in everything except Mobile, submit, check that the form is **not** submitted and Mobile is flagged invalid.                                            | `practice-form-submit.spec.ts`                |
| TC-03 to TC-17 (extra) | Other required fields, Mobile and Email validation, minimum valid submission, text handling, State/City dependency, two known issues.                                          | the other files in `src/tests/practice-form/` |

**What "gives an error" means on this site.** I inspected the live form before writing the tests: it shows **no error text at all**. On submit it adds the class `was-validated` to the form; invalid fields match `:invalid` and get a red border (`rgb(220, 53, 69)`), and no confirmation dialog appears. TC-02 therefore asserts exactly that (no dialog, Mobile `:invalid`, red border, `was-validated`, the other values still in the form). It does not invent an error message.

## 2. Tech stack and why

| Tool                                          | Why                                                                                                                                           |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Playwright + TypeScript                       | Auto-waiting and web-first assertions (no sleeps), built-in HTML report, traces, screenshots and video; strict typing catches mistakes early. |
| npm, Node 22 LTS                              | Reproducible installs with `npm ci` and a lockfile; Node version pinned in `.nvmrc`.                                                          |
| ESLint + `eslint-plugin-playwright`, Prettier | Enforce best practices (no `waitForTimeout`, no raw locators in tests, no `force`) and consistent style.                                      |
| Docker (official Playwright image)            | Same result on any machine without installing Node or browsers.                                                                               |

All dependency versions are pinned exactly in `package.json`. (TypeScript is on 6.0.x because `typescript-eslint` does not support 7.x yet.)

## 3. Project structure

```
.
├── src/
│   ├── config/env.ts                       # typed environment config
│   ├── fixtures/base-test.ts               # shared `test`: blocks third-party requests (ads, analytics) for every test
│   ├── pages/practice-form/
│   │   ├── practiceFormPage.ts             # every locator, action and verification of the form
│   │   ├── resultDialog.ts                 # the "Thanks for submitting" dialog
│   │   └── practiceFormTypes.ts            # Student and option types
│   ├── utils/date/dateUtils.ts             # month names and the dialog date format
│   └── tests/practice-form/
│       ├── practice-form-submit.spec.ts    # TC-01, TC-02
│       ├── required-fields.spec.ts         # TC-03 to TC-06
│       ├── mobile-validation.spec.ts       # TC-07 to TC-09
│       ├── email-validation.spec.ts        # TC-10, TC-11
│       ├── result-dialog.spec.ts           # TC-12, TC-13, TC-14, TC-16
│       ├── state-city.spec.ts              # TC-15, TC-17
│       └── testData/                       # typed data, expected result rows, files/sample-picture.png
├── docs/test-cases.xlsx                    # the test cases, maintained by hand
├── Dockerfile, docker-compose.yml, .dockerignore
├── playwright.config.ts, eslint.config.mjs, tsconfig.json, .prettierrc, .editorconfig
├── bootstrap.sh, bootstrap.ps1             # one-command setup (macOS, Linux, Windows)
├── .env.example, .nvmrc, .gitignore
└── .github/workflows/tests.yml             # optional CI
```

## 4. Setup on a fresh machine

**Prerequisites**

|                                       | macOS                                                             | Windows                                           | Linux (Debian/Ubuntu)          |
| ------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------- | ------------------------------ |
| Git                                   | `xcode-select --install` or `brew install git`                    | <https://git-scm.com/download/win>                | `sudo apt install git`         |
| Node.js 22 LTS (includes npm)         | <https://nodejs.org>, or `brew install node@22`, or `nvm install` | <https://nodejs.org> installer (or `nvm-windows`) | NodeSource / `nvm install`     |
| Docker (optional, only for section 6) | Docker Desktop                                                    | Docker Desktop (WSL 2)                            | Docker Engine + Compose plugin |

Check with `node --version` (must be 22.13 or newer) and `git --version`.

**One-command setup:** run `./bootstrap.sh` and tell it which operating system you are on. It asks (`1` macOS, `2` Windows, `3` Linux), or you can pass it: `./bootstrap.sh macos`, `./bootstrap.sh linux`, `./bootstrap.sh windows`. It refuses to continue if your answer does not match the machine. It installs Node (the version in `.nvmrc`), the npm dependencies and the Playwright Chromium browser, and is safe to run again.

- **macOS:** installs Homebrew and nvm if missing, and adds nvm to `~/.zshrc` and `~/.bashrc`.
- **Linux (also WSL):** installs nvm if missing, and the browser's system libraries with `--with-deps`, which asks for `sudo`. It needs `curl`.
- **Windows:** in PowerShell run `powershell -ExecutionPolicy Bypass -File .\bootstrap.ps1` (or `./bootstrap.sh windows` from Git Bash, which calls it). It installs Node 22 with `winget` if needed. This script has not been run on a real Windows machine yet.

The browser is downloaded to Playwright's cache folder, outside the project (see below). If you prefer to do it by hand, use these commands:

**Commands**

```bash
git clone <repository-url> demoqa-tests
cd demoqa-tests
node --version                      # must be v22.13 or newer
npm ci                              # installs the exact dependency versions from package-lock.json
npx playwright install chromium     # downloads the test browser (see below); on Linux add --with-deps
npm test                            # runs all tests
npm run report                      # opens the HTML report
```

What `npx playwright install chromium` does:

- It **downloads the browser** into Playwright's **user-level cache, outside the project folder**: `~/Library/Caches/ms-playwright` (macOS), `~/.cache/ms-playwright` (Linux), `%USERPROFILE%\AppData\Local\ms-playwright` (Windows). The download is roughly 100-300 MB. Browsers are shared between projects. Without the `chromium` argument Playwright also downloads Firefox and WebKit, which this repo does not need by default.
- On Linux, `npx playwright install --with-deps chromium` additionally installs the **operating system libraries** the browser needs (it uses `apt` and needs `sudo`); on macOS and Windows `--with-deps` does nothing extra.

## 5. Run locally

| Goal                               | Command                                                         |
| ---------------------------------- | --------------------------------------------------------------- |
| All tests                          | `npm test`                                                      |
| Watch the browser                  | `npm run test:headed`                                           |
| Playwright UI mode                 | `npm run test:ui`                                               |
| Happy-flow tests                   | `npm run test:happy`                                            |
| Unhappy-flow tests                 | `npm run test:unhappy`                                          |
| The two required tests             | `npx playwright test --grep "@TC-01\|@TC-02"`                   |
| A single test                      | `npx playwright test --grep @TC-02`                             |
| Open the last report               | `npm run report`                                                |
| Lint                               | `npm run lint`                                                  |
| Type check / format check / format | `npm run typecheck` / `npm run format:check` / `npm run format` |

**Configuration** is through environment variables (or a `.env` file, see `.env.example`); real environment variables win.

| Variable      | Default              | Meaning                                                                                                               |
| ------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `BASE_URL`    | `https://demoqa.com` | Site under test                                                                                                       |
| `HEADLESS`    | `true`               | `false` shows the browser                                                                                             |
| `BROWSER`     | `chromium`           | `chromium`, `firefox` or `webkit` (install it first: `npx playwright install firefox`)                                |
| `WORKERS`     | `2`                  | Parallel workers (kept low because the site is public and shared)                                                     |
| `RETRIES`     | `1`                  | Retries of a failed test. A test that passes only on retry is reported as **flaky**. Use `RETRIES=0` to see flakiness |
| `REPORTS_DIR` | `reports`            | Output folder (git-ignored)                                                                                           |

Example: `BROWSER=firefox RETRIES=0 npm test`. On Windows PowerShell: `$env:RETRIES=0; npm test`.

**Reports** (in `reports/`): `html/` (Playwright HTML report), `junit.xml`, `results.json`, and `test-results/` with traces, screenshots and videos **kept only for failed tests**. Open a trace with `npx playwright show-trace reports/test-results/<test>/trace.zip`.

## 6. Run in Docker

Docker only runs the tests and writes reports; there is no dashboard or extra service. The image is based on the official Playwright image. Its version is pinned in the `Dockerfile` and checked against `package.json` during the build, so a mismatch fails early.

```bash
docker compose run --rm --build tests                          # everything
docker compose run --rm --build tests --grep @happy-flow       # by tag
docker compose run --rm --build tests --grep @TC-02            # a single test
BROWSER=firefox WORKERS=1 docker compose run --rm --build tests
```

- Arguments after `tests` go straight to `playwright test`. `--build` rebuilds the image first (cached layers make this fast); without it Docker reuses an old image and runs old tests.
- Settings: `BROWSER`, `WORKERS`, `RETRIES`, `BASE_URL` (see `docker-compose.yml`).
- Reports are written to `./reports` on the host through a volume. View the HTML report after a run with `npm run report` (needs `npm ci` on the host) or `npx playwright show-report reports/html`.
- To update the Playwright version: change it in `package.json`, the lockfile **and** `ARG PLAYWRIGHT_VERSION` in the `Dockerfile`.

Common Docker problems:

- **Apple silicon (M1/M2/M3):** the Playwright image is multi-architecture, so it runs natively on arm64. If you ever force `--platform linux/amd64` it works but is slow.
- **Chromium crashes or "Target closed":** Chromium needs more shared memory than Docker's default 64 MB. `docker-compose.yml` sets `ipc: host`; with plain `docker run` add `--ipc=host`.
- **Report files owned by root on Linux hosts:** run `sudo chown -R "$USER" reports`.
- **Build says "Version mismatch":** the `Dockerfile` and `package.json` disagree on the Playwright version (see above).
- **Daemon not running:** start Docker Desktop first.

## 7. Test cases

The test cases live in **`docs/test-cases.xlsx`**, which is maintained by hand. Its sheets:

- **Summary**: counts by Status, Priority, Type, Area, Automation and Kind. These are `COUNTIF`/`COUNTIFS` formulas, so they update when you edit the _Test Cases_ sheet.
- **Test Cases**: the automated cases with steps, expected result, source of the expected result, priority, tags, the automated test that covers each one, Status (Not run, Pass, Fail, Blocked, Known issue), last run date and notes.
- **Manual and Skipped**: cases that are not automated, each with the reason.
- **Traceability**: every test case mapped to its automated test, and every test mapped back to a test case.

Each automated test has its ID as the first word of its title and as a tag, for example `TC-01 Happy flow: ...` with the tags `@TC-01` and `@happy-flow` (or `@unhappy-flow`). So `--grep @TC-01` runs that one test, and the ID links a test to its row in the workbook.

Two cases are known issues, marked `test.fail()`:

- **TC-17** asserts that City is cleared when the State changes. The site keeps the old City, so a pair such as Haryana and Delhi can be submitted.
- **TC-16** asserts that the dialog is hidden after clicking Close. The Close button of the success dialog does nothing; only the Escape key closes it.

Both are defects of the site, so both tests are _expected failures_: they show as passed while the defect exists and start failing once the site is fixed, which is the signal to remove `test.fail()`. A test marked `test.fail()` only means something when the rest of the suite passes: if demoqa is down or very slow, such a test also fails and is counted as an "expected failure". Always check that the other tests are green first.

Because the Close button does not close the dialog, the other tests close it with the Escape key.

## 8. Design decisions and assumptions

- **Page Object Model**: all locators, actions and verifications live in `src/pages/practice-form`; specs call only page object methods (ESLint enforces `playwright/no-raw-locators`). Locators prefer `getByRole`, `getByPlaceholder`, then stable ids.
- **Error handling on empty Mobile**: asserted as the site actually behaves (see section 1). The red border colour is checked with a retrying assertion because it animates.
- **Test data** is typed and deterministic (`src/tests/practice-form/testData/studentData.ts`); no random values. Date of birth is chosen through the date picker (5 Jan 1990). The minimal test only checks that the date row is non-empty, because the form pre-fills today's date.
- **Independence**: every test opens its own form in `beforeEach` (each spec creates the page object and calls `navigateToPracticeForm`); no test depends on another or on order.
- **No sleeps**: only auto-waiting and web-first assertions. `test.step` is used for readable reports.
- **Site quirks and workarounds** (each is explained in the JSDoc of the page object method): ads and the fixed footer can overlay the form, so every third-party request is blocked (in the shared `src/fixtures/base-test.ts`) and the page object hides the banner and footer; radio buttons and checkboxes are hidden behind labels, so the label is clicked; the date picker re-focuses its input after a pick, so the page object waits for that before moving on; Subjects is an async autocomplete, so the option click waits for the option to load; State and City are `react-select` widgets and City is enabled only after a State is chosen; the file input has no label, so it is addressed by id.
- Only Chromium is installed and run by default. Firefox and WebKit are selectable with `BROWSER` but were not verified.

## 9. Known limitations

- The site is **public, shared and ad-heavy**, so occasional slowness is possible. How flakiness was reduced: third-party hosts are blocked (a slow ad script otherwise stalled page loads for 30 s); navigation waits for the form itself, not for `load`; the date-picker focus race and the async autocomplete are handled by waiting for observable state; assertions retry; failed tests keep traces, screenshots and video; defaults are 2 workers and 1 retry.
- The site can change at any time; expected values reflect its behaviour on 2026-12-17.
- No error text exists on the form, so none is asserted.
- The workbook was checked by opening it in macOS Numbers, not in Microsoft Excel. Formulas, dropdowns and colour rules use standard features.

## 10. Troubleshooting

| Problem                                                     | Fix                                                                                                                                                                           |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Executable doesn't exist ...` when running tests           | The browser is not installed: `npx playwright install chromium` (add `--with-deps` on Linux). Run it again after changing the Playwright version                              |
| Node errors such as `process.loadEnvFile is not a function` | Node is too old; use Node 22 (`nvm use`)                                                                                                                                      |
| Timeouts on `page.goto` or the form does not appear         | The public site is slow or unreachable. Retry, lower `WORKERS` (`WORKERS=1`), check proxy/VPN                                                                                 |
| The First Name field never appears and many tests time out  | demoqa may be slow or temporarily unavailable (its scripts can hang in a browser for several minutes while `curl` still works). Wait a few minutes and retry; use `WORKERS=1` |
| A test passes only on retry                                 | It is reported as "flaky". Run with `RETRIES=0`, open its trace, and report it                                                                                                |
| TC-16 or TC-17 shows as passed although the bug exists      | Expected: they are expected failures (`test.fail`). If one shows as **failed** while the rest of the suite is green, the site was fixed; remove its `test.fail()`             |
| Linux: browser fails to start                               | `npx playwright install --with-deps chromium`                                                                                                                                 |
| Windows: scripts disabled in PowerShell                     | Use `cmd` or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`                                                                                                        |
