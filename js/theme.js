// Apply the saved theme before the page paints (home page only has the toggle).
try {
  if (document.querySelector('script[src="js/theme.js"]') && /(\/|index\.html)$/.test(location.pathname)) {
    document.documentElement.dataset.bsTheme = localStorage.getItem('theme') || 'light';
  }
} catch (e) {}
