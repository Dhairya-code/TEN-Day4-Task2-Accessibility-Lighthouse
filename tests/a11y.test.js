import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  TAB_KEYS,
  computeContrastRatio,
  evaluateWcagContrast,
  getNextTabIndex,
  getRelativeLuminance,
  validateHexColor,
} from '../src/a11yLogic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('getNextTabIndex handles ArrowRight, ArrowLeft, Home, End, and wrapping', () => {
  assert.equal(getNextTabIndex({ currentIndex: 0, key: TAB_KEYS.ARROW_RIGHT, totalTabs: 4 }), 1);
  assert.equal(getNextTabIndex({ currentIndex: 3, key: TAB_KEYS.ARROW_RIGHT, totalTabs: 4 }), 0);
  assert.equal(getNextTabIndex({ currentIndex: 0, key: TAB_KEYS.ARROW_LEFT, totalTabs: 4 }), 3);
  assert.equal(getNextTabIndex({ currentIndex: 2, key: TAB_KEYS.HOME, totalTabs: 4 }), 0);
  assert.equal(getNextTabIndex({ currentIndex: 1, key: TAB_KEYS.END, totalTabs: 4 }), 3);
});

test('getNextTabIndex returns null for non-navigation keys or invalid indices', () => {
  assert.equal(getNextTabIndex({ currentIndex: 0, key: 'Enter', totalTabs: 4 }), null);
  assert.equal(getNextTabIndex({ currentIndex: -1, key: TAB_KEYS.ARROW_RIGHT, totalTabs: 4 }), null);
  assert.equal(getNextTabIndex({ currentIndex: 0, key: TAB_KEYS.ARROW_RIGHT, totalTabs: 0 }), null);
});

test('validateHexColor normalizes 3-digit and 6-digit hex and rejects invalid values', () => {
  assert.deepEqual(validateHexColor('#fff'), { valid: true, hex: '#ffffff', error: '' });
  assert.deepEqual(validateHexColor(' #0F172A '), { valid: true, hex: '#0f172a', error: '' });
  assert.equal(validateHexColor('rgb(0,0,0)').valid, false);
  assert.equal(validateHexColor('#12345').valid, false);
  assert.equal(validateHexColor(123).valid, false);
});

test('getRelativeLuminance and computeContrastRatio match WCAG math', () => {
  assert.equal(getRelativeLuminance('#000000'), 0);
  assert.equal(getRelativeLuminance('#ffffff'), 1);

  const blackWhite = computeContrastRatio('#000000', '#ffffff');
  assert.equal(blackWhite.ok, true);
  assert.equal(blackWhite.ratio, 21);

  const slateWhite = evaluateWcagContrast('#0f172a', '#ffffff');
  assert.equal(slateWhite.ok, true);
  assert.ok(slateWhite.ratio > 15);
  assert.equal(slateWhite.levels.aaNormal, true);
  assert.equal(slateWhite.levels.aaaNormal, true);

  const lowContrast = evaluateWcagContrast('#94a3b8', '#ffffff');
  assert.equal(lowContrast.ok, true);
  assert.equal(lowContrast.levels.aaNormal, false);
});

test('index.html implements ARIA tablist, tabpanels, aria-labels, and skip link', () => {
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.match(html, /class="skip-link"\s+href="#main-content"/);
  assert.match(html, /role="tablist"/);
  assert.match(html, /role="tab"/);
  assert.match(html, /role="tabpanel"/);
  assert.match(html, /aria-selected="true"/);
  assert.match(html, /aria-controls="panel-overview"/);
  assert.match(html, /aria-labelledby="tab-overview"/);
  assert.match(html, /aria-label="/);
});

test('styles.css includes focus-visible outlines and prefers-reduced-motion', () => {
  const css = fs.readFileSync(path.join(rootDir, 'styles.css'), 'utf8');
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
