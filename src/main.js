import { evaluateWcagContrast, getNextTabIndex } from './a11yLogic.js';

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
const liveStatus = document.getElementById('tab-live-status');

function activateTab(nextIndex, { moveFocus = false } = {}) {
  if (nextIndex < 0 || nextIndex >= tabs.length) return;

  tabs.forEach((tab, idx) => {
    const selected = idx === nextIndex;
    tab.setAttribute('aria-selected', String(selected));
    tab.setAttribute('tabindex', selected ? '0' : '-1');
    const panelId = tab.getAttribute('aria-controls');
    const panel = panels.find((p) => p.id === panelId);
    if (panel) {
      panel.hidden = !selected;
    }
  });

  const activeTab = tabs[nextIndex];
  if (moveFocus) {
    activeTab.focus();
  }
  if (liveStatus) {
    liveStatus.textContent = `${activeTab.textContent.trim()} tab selected.`;
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    activateTab(index, { moveFocus: false });
  });

  tab.addEventListener('keydown', (event) => {
    const nextIndex = getNextTabIndex({
      currentIndex: index,
      key: event.key,
      totalTabs: tabs.length,
    });
    if (nextIndex !== null) {
      event.preventDefault();
      activateTab(nextIndex, { moveFocus: true });
    }
  });
});

// Contrast checker wiring
const contrastForm = document.getElementById('contrast-form');
const fgInput = document.getElementById('fg-input');
const bgInput = document.getElementById('bg-input');
const swapBtn = document.getElementById('swap-colors-btn');
const contrastError = document.getElementById('contrast-error');
const previewSample = document.getElementById('preview-sample-text');
const ratioOutput = document.getElementById('ratio-output');
const wcagBadges = document.getElementById('wcag-badges');

function renderContrast() {
  const result = evaluateWcagContrast(fgInput.value, bgInput.value);
  if (!result.ok) {
    contrastError.textContent = result.error;
    return;
  }

  contrastError.textContent = '';
  previewSample.style.color = result.fg;
  previewSample.style.backgroundColor = result.bg;
  ratioOutput.textContent = `${result.ratio}:1`;

  const checks = [
    ['AA Normal (>= 4.5:1)', result.levels.aaNormal],
    ['AA Large (>= 3.0:1)', result.levels.aaLarge],
    ['AAA Normal (>= 7.0:1)', result.levels.aaaNormal],
  ];

  wcagBadges.replaceChildren();
  for (const [label, passed] of checks) {
    const li = document.createElement('li');
    li.className = `wcag-badge ${passed ? 'wcag-pass' : 'wcag-fail'}`;
    li.textContent = `${label}: ${passed ? 'PASS' : 'FAIL'}`;
    wcagBadges.appendChild(li);
  }
}

contrastForm.addEventListener('submit', (event) => {
  event.preventDefault();
  renderContrast();
});

swapBtn.addEventListener('click', () => {
  const temp = fgInput.value;
  fgInput.value = bgInput.value;
  bgInput.value = temp;
  renderContrast();
});

// Initial render
renderContrast();
