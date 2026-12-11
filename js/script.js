// Load the existing site interactions from the repository root.
// Pages are at the root too, so this path resolves correctly on GitHub Pages.
const legacyScript = document.createElement('script');
legacyScript.src = 'script.js';
legacyScript.async = false;
document.head.appendChild(legacyScript);
