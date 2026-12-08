(function () {
  var STORAGE_KEY = 'kp-landing-theme';

  function getSavedTheme() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_err) {
      // ignore storage errors
    }
    return 'dark';
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      var isLight = theme === 'light';
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute(
        'aria-label',
        isLight ? 'Переключить на тёмную тему' : 'Переключить на светлую тему'
      );
      btn.setAttribute('title', isLight ? 'Тёмная тема' : 'Светлая тема');
      var sunIcon = btn.querySelector('.icon-sun');
      var moonIcon = btn.querySelector('.icon-moon');
      if (sunIcon) sunIcon.style.display = isLight ? 'none' : 'block';
      if (moonIcon) moonIcon.style.display = isLight ? 'block' : 'none';
    }
  }

  var currentTheme = getSavedTheme();
  applyTheme(currentTheme);

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(currentTheme);
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      currentTheme = currentTheme === 'light' ? 'dark' : 'light';
      applyTheme(currentTheme);
      try {
        localStorage.setItem(STORAGE_KEY, currentTheme);
      } catch (_err) {
        // ignore storage errors
      }
    });
  });
})();
