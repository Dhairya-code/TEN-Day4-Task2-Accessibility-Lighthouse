/**
 * Pure accessibility, roving-tabindex, and WCAG contrast logic for A11yHub (Day 4 Task 2).
 */

export const TAB_KEYS = Object.freeze({
  ARROW_RIGHT: 'ArrowRight',
  ARROW_LEFT: 'ArrowLeft',
  HOME: 'Home',
  END: 'End',
});

/**
 * Computes the next active tab index for WAI-ARIA horizontal tablist keyboard navigation.
 * Returns null when the key is not a tab-navigation key or inputs are invalid.
 */
export function getNextTabIndex({ currentIndex, key, totalTabs }) {
  if (
    !Number.isInteger(currentIndex) ||
    !Number.isInteger(totalTabs) ||
    totalTabs <= 0 ||
    currentIndex < 0 ||
    currentIndex >= totalTabs
  ) {
    return null;
  }

  switch (key) {
    case TAB_KEYS.ARROW_RIGHT:
      return (currentIndex + 1) % totalTabs;
    case TAB_KEYS.ARROW_LEFT:
      return (currentIndex - 1 + totalTabs) % totalTabs;
    case TAB_KEYS.HOME:
      return 0;
    case TAB_KEYS.END:
      return totalTabs - 1;
    default:
      return null;
  }
}

/**
 * Validates and normalizes a CSS hex color (#RGB or #RRGGBB) into #rrggbb.
 */
export function validateHexColor(raw) {
  if (typeof raw !== 'string') {
    return { valid: false, hex: null, error: 'Color must be a string.' };
  }
  const trimmed = raw.trim();
  const shortMatch = /^#([0-9a-fA-F]{3})$/.exec(trimmed);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].split('');
    return {
      valid: true,
      hex: `#${r}${r}${g}${g}${b}${b}`.toLowerCase(),
      error: '',
    };
  }
  const fullMatch = /^#([0-9a-fA-F]{6})$/.exec(trimmed);
  if (fullMatch) {
    return {
      valid: true,
      hex: `#${fullMatch[1].toLowerCase()}`,
      error: '',
    };
  }
  return {
    valid: false,
    hex: null,
    error: 'Enter a valid 3- or 6-digit hex color (e.g. #0f172a).',
  };
}

function hexToRgb(hex) {
  const clean = hex.slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function linearizeChannel(channel255) {
  const srgb = channel255 / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/**
 * Calculates WCAG 2.x relative luminance (0 to 1) for a validated #rrggbb color.
 */
export function getRelativeLuminance(rawHex) {
  const check = validateHexColor(rawHex);
  if (!check.valid) {
    throw new RangeError(check.error);
  }
  const { r, g, b } = hexToRgb(check.hex);
  const R = linearizeChannel(r);
  const G = linearizeChannel(g);
  const B = linearizeChannel(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Computes WCAG 2.x contrast ratio between foreground and background hex colors.
 */
export function computeContrastRatio(fgHex, bgHex) {
  const fgCheck = validateHexColor(fgHex);
  if (!fgCheck.valid) {
    return { ok: false, error: `Foreground: ${fgCheck.error}`, ratio: null };
  }
  const bgCheck = validateHexColor(bgHex);
  if (!bgCheck.valid) {
    return { ok: false, error: `Background: ${bgCheck.error}`, ratio: null };
  }

  const l1 = getRelativeLuminance(fgCheck.hex);
  const l2 = getRelativeLuminance(bgCheck.hex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);

  return {
    ok: true,
    error: '',
    fg: fgCheck.hex,
    bg: bgCheck.hex,
    ratio: Number(ratio.toFixed(2)),
  };
}

/**
 * Evaluates a contrast ratio against WCAG 2.2 AA and AAA thresholds.
 */
export function evaluateWcagContrast(fgHex, bgHex) {
  const res = computeContrastRatio(fgHex, bgHex);
  if (!res.ok) {
    return { ...res, levels: null };
  }
  return {
    ...res,
    levels: {
      aaNormal: res.ratio >= 4.5,
      aaLarge: res.ratio >= 3.0,
      aaaNormal: res.ratio >= 7.0,
      aaaLarge: res.ratio >= 4.5,
    },
  };
}
