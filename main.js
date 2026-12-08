'use strict';

const mobileBreakpoint = window.matchMedia('(max-width: 1024px)');
const menuButton = document.getElementById('burger');
const mobileNav = document.getElementById('mobileNav');

function setMenuOpen(open) {
  mobileNav.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.hidden = false;
menuButton.addEventListener('click', () => setMenuOpen(mobileNav.hidden));
mobileNav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link) {
    setMenuOpen(false);
    if (link.target === '_blank') menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (!mobileNav.hidden && !mobileNav.contains(event.target) && !menuButton.contains(event.target)) {
    setMenuOpen(false);
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileNav.hidden) {
    setMenuOpen(false);
    menuButton.focus();
  }
});
mobileBreakpoint.addEventListener('change', () => setMenuOpen(false));

const themeButton = document.querySelector('[data-theme-toggle]');
const themePreference = window.matchMedia('(prefers-color-scheme: dark)');
const themeStorageKey = 'spbstu-navigator-theme';
const moonIcon = themeButton.innerHTML;
const sunIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>';
let preferredTheme;

try {
  preferredTheme = localStorage.getItem(themeStorageKey);
} catch {
  // Системная тема остаётся доступной при ограниченном доступе к хранилищу.
}

function applyTheme() {
  const dark = preferredTheme ? preferredTheme === 'dark' : themePreference.matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeButton.innerHTML = dark ? sunIcon : moonIcon;
  themeButton.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
}

applyTheme();
themeButton.hidden = false;
themePreference.addEventListener('change', applyTheme);
themeButton.addEventListener('click', () => {
  preferredTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  try {
    localStorage.setItem(themeStorageKey, preferredTheme);
  } catch {
    // Выбор действует до закрытия страницы.
  }
});

const searchInput = document.getElementById('lmsSearch');
const clearSearch = document.getElementById('lmsSearchClear');
const searchStatus = document.getElementById('lmsStatus');

function normalize(text) {
  return text.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
}

const instituteCards = [...document.querySelectorAll('.institute-card')].map(card => ({
  card,
  keywords: normalize(`${card.dataset.name} ${card.querySelector('.inst-header').textContent} ${card.querySelector('p').textContent}`)
}));

function filterInstitutes() {
  const tokens = normalize(searchInput.value).split(' ').filter(Boolean);
  let count = 0;
  for (const { card, keywords } of instituteCards) {
    card.hidden = !tokens.every(token => keywords.includes(token));
    if (!card.hidden) count++;
  }

  clearSearch.disabled = searchInput.value.length === 0;
  searchStatus.textContent = count
    ? `Найдено: ${count} из ${instituteCards.length}`
    : 'Институты не найдены. Проверь название или попробуй сокращение.';
}

searchInput.addEventListener('input', filterInstitutes);
clearSearch.addEventListener('click', () => {
  searchInput.value = '';
  searchInput.focus();
  filterInstitutes();
});
filterInstitutes();
searchInput.closest('.lms-search-wrap').hidden = false;

