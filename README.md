# Day 4 — Task 2: ARIA Labels, Keyboard-Navigable Tabs, Contrast & Lighthouse (`A11yHub`)

**A11yHub** is an accessible dashboard demonstrating WAI-ARIA keyboard-navigable tabs, descriptive `aria-label` / `aria-labelledby` / `aria-live` semantics, WCAG 2.2 contrast guidelines with an interactive contrast checker, automated Node tests, and verified Google Lighthouse scores.

## Project Structure

```text
Task 2/
├── index.html              # Semantic landmarks, skip link, ARIA tablist/tabpanels, contrast checker
├── styles.css              # High-contrast palette, :focus-visible outlines, reduced-motion support
├── package.json            # ES module manifest with `npm test` (`node --test`)
├── lighthouse-report.json  # Headless Chrome Lighthouse audit output
├── src/
│   ├── a11yLogic.js        # Pure roving-tabindex navigation, hex validation, and WCAG contrast math
│   └── main.js             # Tablist keyboard/click handlers and contrast checker DOM bindings
├── tests/
│   └── a11y.test.js        # Automated unit & static HTML/CSS accessibility checks
└── README.md               # Documentation, Lighthouse results, and design choices
```

## Accessibility & Contrast Features

- **Keyboard-Navigable Tabs (`role="tablist"`, `role="tab"`, `role="tabpanel"`)**:
  - Uses roving `tabindex` (`0` on the active tab, `-1` on inactive tabs) so <kbd>Tab</kbd> moves cleanly into and out of the tablist.
  - Supports <kbd>ArrowRight</kbd> / <kbd>ArrowLeft</kbd> (wrapping at both ends), <kbd>Home</kbd>, and <kbd>End</kbd>.
  - Announces tab changes via an `aria-live="polite"` region (`#tab-live-status`).
- **ARIA Labels & Landmarks**:
  - Skip-to-main-content link (`.skip-link`) targeting `#main-content`.
  - Explicit `aria-label` attributes on navigation, tablist, color inputs, action buttons, and WCAG result badges.
- **WCAG 2.2 Contrast Guidelines**:
  - Primary text (`#0f172a` on `#ffffff`) achieves `17.7:1` (AAA), muted text (`#334155` on `#ffffff`) achieves `10.3:1` (AAA), primary action buttons (`#ffffff` on `#1d4ed8`) achieve `6.7:1` (AA+), and input/tab borders (`#64748b` on `#ffffff`) exceed the `3:1` non-text contrast requirement.

## Design Choices

1. **Roving `tabindex` Over Multiple Tab Stops**:
   - Following the WAI-ARIA Authoring Practices Guide (APG) Tabs Pattern, only the active tab has `tabindex="0"`, while inactive tabs use `tabindex="-1"` and are navigated with arrow keys. This prevents keyboard users from having to press <kbd>Tab</kbd> through every inactive tab before reaching the active panel content.
2. **Automatic Activation on Arrow Keys**:
   - Pressing <kbd>ArrowLeft</kbd>/<kbd>ArrowRight</kbd>/<kbd>Home</kbd>/<kbd>End</kbd> moves focus and immediately activates the corresponding tabpanel, which is ideal for lightweight local panels with no network latency.
3. **Pure Math & Navigation Module (`src/a11yLogic.js`)**:
   - Separating `getNextTabIndex`, `validateHexColor`, `getRelativeLuminance`, and `evaluateWcagContrast` from DOM code allows deterministic unit testing of keyboard wrapping and WCAG luminance formulas in `node --test`.
4. **High-Contrast Non-Text Borders & `:focus-visible`**:
   - Subtle light-gray borders often fail WCAG 1.4.11 (`3:1` for UI components). Using `#64748b` (`4.76:1` on white) for inputs and inactive tab borders ensures clear visual boundaries, paired with a `3px` `#1d4ed8` `:focus-visible` outline for keyboard users.
5. **Inline SVG Favicon**:
   - An initial Lighthouse run flagged a `404` console error for `/favicon.ico` (lowering Best Practices to `96`). Embedding a lightweight data-URI SVG favicon eliminated the network request and console error, bringing Best Practices to `100`.

## Input Checks

- **`getNextTabIndex({ currentIndex, key, totalTabs })`**: Validates integer indices (`0 <= currentIndex < totalTabs`), positive `totalTabs`, and returns `null` for non-navigation keys.
- **`validateHexColor(raw)`**: Rejects non-strings and malformed colors, normalizes valid `#RGB` and `#RRGGBB` strings to lowercase 6-digit hex, and surfaces inline `role="alert"` errors.
- **`computeContrastRatio(fgHex, bgHex)`**: Validates both foreground and background colors before computing sRGB linearization and relative luminance.

## Lighthouse Audit Results

Run against `http://127.0.0.1:4173` using headless Chrome (`lighthouse-report.json`):

| Category | Score |
| :--- | :---: |
| **Performance** | **99** |
| **Accessibility** | **100** |
| **Best Practices** | **100** |
| **SEO** | **100** |

## Running & Testing

```powershell
# Run automated tests
npm test

# Serve locally and run Lighthouse
python -m http.server 4173 --bind 127.0.0.1
npx lighthouse http://127.0.0.1:4173 --only-categories=performance,accessibility,best-practices,seo
```
