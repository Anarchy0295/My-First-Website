// Load the existing site interactions from their original location.
// This keeps behavior identical while pages transition to the organized asset path.
const legacyScript = document.createElement('script');
legacyScript.src = '../script.js';
legacyScript.async = false;
document.head.appendChild(legacyScript);
