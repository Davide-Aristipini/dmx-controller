# Contributing

The interface is in Italian. Issues and pull requests in Italian or English are welcome. See the [roadmap](ROADMAP.md) and [security policy](SECURITY.md).

## Setup

Use Node.js 22 or 24 and npm. From the repository root:

```sh
npm ci
npx playwright install --only-shell chromium
npm test
npm run build
npm run test:integration
```

Open `dist/index.html` locally. On a headless Linux machine, install the browser libraries using `npx playwright install --with-deps --only-shell chromium`.

The browser app uses classic scripts so the release works directly from disk. `npm run build` compiles the checked-in `css/utilities.css`, checks JavaScript syntax and local asset links, and creates `dist/`. Commit regenerated CSS when the utility classes change. Keep credentials, development tools and personal project files out of `dist/`.

## Where to make changes

- `js/project.js` contains pure fixture allocation, validation and project generation shared with `tools/mcp.mjs`.
- `js/patch.js` and `css/patch.css` implement the offline designer.
- `js/dmx-controller.js` owns the serial port, channel buffer and timed frame loop.
- `tests/*.test.mjs` run in Node, including an MCP client/server exchange. `tests/*.spec.mjs` use Chromium offline with a mocked serial port.

## Pull requests

1. Branch from `main`. Describe the operator workflow, expected result and potential impact on live output.
2. Add regression tests for changed logic. Include edge addresses, malformed files and cancellation where applicable.
3. Use simulated hardware for automated checks. Keep manual tests separate, with safe intensity and an operator in control. Label measured hardware results explicitly.
4. Run all checks, update the changelog and include redacted screenshots for visual changes. Avoid unrelated formatting changes.

CI checks both supported Node versions and packages `dmx-controller.zip` and `SHA256SUMS`. The MIT license covers contributions to this repository.
