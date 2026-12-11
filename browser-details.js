'use strict';
const set = (id, value) => { document.getElementById(id).textContent = value || 'Not available'; };
const ua = navigator.userAgent || '';
const uaPlatform = navigator.userAgentData?.platform;
const appleTablet = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
const os = /iPad/i.test(ua) || appleTablet ? 'iPadOS' :
  /iPhone|iPod/i.test(ua) ? 'iOS' :
  uaPlatform || (/Android/i.test(ua) ? 'Android' :
  /Windows/i.test(ua) ? 'Windows' : /CrOS/i.test(ua) ? 'ChromeOS' :
  /Macintosh/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'Not available');
const browsers = [
  [/SamsungBrowser\//i, 'Samsung Internet'], [/Edg(?:A|iOS)?\//i, 'Microsoft Edge'],
  [/OPR\/|OPiOS\//i, 'Opera'], [/Firefox\/|FxiOS\//i, 'Firefox'],
  [/; wv\)/i, 'Android WebView'], [/Chrome\/|CriOS\//i, 'Chrome (or Chromium-based)'],
  [/Safari\//i, 'Safari']
];
set('browser', browsers.find(([pattern]) => pattern.test(ua))?.[1] || 'Not recognised');
set('os', os);
set('language', navigator.language);
try { set('zone', Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { /* Optional browser detail. */ }
if (screen.width > 0 && screen.height > 0) set('screen', `${screen.width} × ${screen.height} CSS pixels`);


const versionTokens = ['SamsungBrowser','EdgA','EdgiOS','Edg','OPR','OPiOS','Firefox','FxiOS','Chrome','CriOS','Version'];
const major = versionTokens.map(token => ua.match(new RegExp('\\b' + token + '/(\\d+)'))?.[1]).find(Boolean);
set('browser-version', major);
const positive = x => Number.isFinite(x) && x > 0;
const dims = (w,h) => positive(w) && positive(h) ? w + ' × ' + h + ' CSS px' : '';
const updateViewport = () => set('viewport', dims(window.innerWidth, window.innerHeight));
updateViewport();
window.addEventListener('resize', updateViewport, {passive:true});
set('pixel-ratio', positive(window.devicePixelRatio) ? window.devicePixelRatio + '×' : '');
set('colour-depth', positive(screen.colorDepth) ? screen.colorDepth + '-bit' : '');
set('touch', Number.isInteger(navigator.maxTouchPoints) ? navigator.maxTouchPoints + ' simultaneous touches' : '');
set('cpu', positive(navigator.hardwareConcurrency) ? navigator.hardwareConcurrency + ' logical cores' : '');
set('ram', positive(navigator.deviceMemory) ? 'About ' + navigator.deviceMemory + ' GB' : 'Not reported by this browser');
set('theme', typeof window.matchMedia === 'function' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'Dark' : 'Light / no preference') : '');
set('motion', typeof window.matchMedia === 'function' ? (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Reduced' : 'No preference') : '');

async function showIP() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch('https://api64.ipify.org/?format=json', {
      credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: controller.signal
    });
    if (!response.ok) throw new Error('Lookup failed');
    const {ip} = await response.json();
    let kind = '';
    if (typeof ip === 'string' && /^(?:\d{1,3}\.){3}\d{1,3}$/.test(ip) &&
      ip.split('.').every(value => Number(value) <= 255)) kind = 'IPv4';
    if (typeof ip === 'string' && ip.includes(':') && /^[a-f0-9:.]{2,45}$/i.test(ip)) {
      try { new URL('http://[' + ip + ']/'); kind = 'IPv6'; } catch { /* Invalid address. */ }
    }
    if (!kind) throw new Error('Invalid address');
    set('ip', ip + ' (' + kind + ')');
  } catch {
    set('ip', 'Unavailable on this connection');
  } finally {
    clearTimeout(timeout);
  }
}
void showIP();
