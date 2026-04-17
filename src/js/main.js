import { analyze } from './analyzer.js';
import { initTheme } from './theme.js';

const COLLAPSED_ROWS = 5;

const el = {
  textarea: document.getElementById('text-input'),
  excludeSpaces: document.getElementById('exclude-spaces'),
  setLimit: document.getElementById('set-limit'),
  limitInput: document.getElementById('limit-input'),
  limitWarning: document.getElementById('limit-warning'),
  limitWarningText: document.getElementById('limit-warning-text'),
  readingTime: document.getElementById('reading-time'),
  statCharacters: document.getElementById('stat-characters'),
  statWords: document.getElementById('stat-words'),
  statSentences: document.getElementById('stat-sentences'),
  densityEmpty: document.getElementById('density-empty'),
  densityList: document.getElementById('density-list'),
  densityToggle: document.getElementById('density-toggle'),
  densityToggleLabel: document.querySelector('[data-toggle-label]'),
  themeToggle: document.getElementById('theme-toggle'),
  logo: document.querySelector('[data-logo]'),
  themeIcon: document.querySelector('[data-theme-icon]'),
};

let state = {
  expanded: false,
};

initTheme({
  toggleEl: el.themeToggle,
  logoEl: el.logo,
  iconEl: el.themeIcon,
});

el.textarea.addEventListener('input', render);
el.excludeSpaces.addEventListener('change', render);
el.setLimit.addEventListener('change', () => {
  el.limitInput.hidden = !el.setLimit.checked;
  if (el.setLimit.checked) el.limitInput.focus();
  render();
});
el.limitInput.addEventListener('input', render);
el.densityToggle.addEventListener('click', () => {
  state.expanded = !state.expanded;
  render();
});

render();

function render() {
  const text = el.textarea.value;
  const excludeSpaces = el.excludeSpaces.checked;
  const result = analyze(text, { excludeSpaces });

  renderStats(result);
  renderReadingTime(result.readingTime);
  renderLimitWarning(text, excludeSpaces);
  renderDensity(result.density);
}

function renderStats({ characters, words, sentences }) {
  el.statCharacters.textContent = pad(characters);
  el.statWords.textContent = pad(words);
  el.statSentences.textContent = pad(sentences);
}

function renderReadingTime({ display }) {
  el.readingTime.innerHTML = `Approx. reading time: <strong>${display}</strong>`;
}

function renderLimitWarning(text, excludeSpaces) {
  const limitActive = el.setLimit.checked;
  const limit = Number(el.limitInput.value);
  const chars = excludeSpaces ? text.replace(/\s/g, '').length : text.length;

  if (limitActive && Number.isFinite(limit) && limit > 0 && chars > limit) {
    el.limitWarning.hidden = false;
    el.limitWarningText.innerHTML = `Limit reached! Your text exceeds <strong>${limit}</strong> characters.`;
    el.textarea.setAttribute('aria-invalid', 'true');
  } else {
    el.limitWarning.hidden = true;
    el.textarea.removeAttribute('aria-invalid');
  }
}

function renderDensity({ total, entries }) {
  if (total === 0) {
    el.densityEmpty.hidden = false;
    el.densityList.hidden = true;
    el.densityList.innerHTML = '';
    el.densityToggle.hidden = true;
    return;
  }

  el.densityEmpty.hidden = true;
  el.densityList.hidden = false;

  const visible = state.expanded ? entries : entries.slice(0, COLLAPSED_ROWS);
  el.densityList.innerHTML = visible.map(renderDensityRow).join('');

  const hasOverflow = entries.length > COLLAPSED_ROWS;
  el.densityToggle.hidden = !hasOverflow;
  el.densityToggle.setAttribute('aria-expanded', String(state.expanded));
  el.densityToggleLabel.textContent = state.expanded ? 'See less' : 'See more';
}

function renderDensityRow({ letter, count, percent }) {
  const width = percent.toFixed(2);
  return `
    <li class="density__item">
      <span class="density__letter">${escapeHtml(letter)}</span>
      <span class="density__bar" role="presentation">
        <span class="density__bar-fill" style="--fill: ${width}%"></span>
      </span>
      <span class="density__count">${count} (${percent.toFixed(2)}%)</span>
    </li>
  `;
}

function pad(n) {
  return n.toString().padStart(2, '0');
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);
}
