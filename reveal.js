'use strict';
const reveal = document.querySelector('#reveal');
const status = document.querySelector('#status');
const result = document.querySelector('#result');
let showing = false;
reveal.hidden = false;
reveal.addEventListener('click', async () => {
  if (showing) {
    showing = false;
    result.hidden = true;
    result.textContent = '';
    status.textContent = 'Address hidden.';
    reveal.textContent = 'Show my public IP';
    return;
  }
  reveal.disabled = true;
  status.textContent = 'Checking your connection…';
  const cancel = new AbortController();
  const timeout = setTimeout(() => cancel.abort(), 7000);
  try {
    const response = await fetch('https://api64.ipify.org?format=json', {
      credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: cancel.signal
    });
    if (!response.ok) throw new Error('Lookup failed');
    const {ip} = await response.json();
    let kind = '';
    if (typeof ip === 'string' && /^(?:\d{1,3}\.){3}\d{1,3}$/.test(ip) && ip.split('.').every(x => Number(x) <= 255)) kind = 'IPv4';
    if (typeof ip === 'string' && ip.includes(':') && /^[a-f0-9:.]{2,45}$/i.test(ip)) {
      try { new URL('http://[' + ip + ']/'); kind = 'IPv6'; } catch { /* Invalid address. */ }
    }
    if (!kind) throw new Error('Unrecognised address');
    showing = true;
    result.textContent = 'Public ' + kind + ' address: ' + ip;
    result.hidden = false;
    status.textContent = 'Address revealed below.';
    reveal.textContent = 'Hide my IP';
  } catch {
    status.textContent = 'Public IP lookup unavailable. Your network may block it; the safety tip still applies.';
  } finally {
    clearTimeout(timeout);
    reveal.disabled = false;
  }
});
