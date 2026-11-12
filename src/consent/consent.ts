// The consent page (pages/consent.html), opened beside a simulated tab whose page is answered by a
// service worker. Chrome shows its permission prompt only from a click here, not from the overlay
// or the service worker. The worker does the rest once it hears the answer.
import { consentTabId, DEBUGGER_PERMISSION } from '../background/swBypass';

const tabId = consentTabId(location.search);
const status = document.getElementById('status');
const say = (text: string): void => {
  if (status) status.textContent = text;
};

const answer = (type: 'consent/granted' | 'consent/declined'): void => {
  if (tabId === null) {
    window.close();
    return;
  }
  void chrome.runtime.sendMessage({ type, tabId }).catch(() => undefined);
};

document.getElementById('allow')?.addEventListener('click', () => {
  chrome.permissions.request(DEBUGGER_PERMISSION).then(
    (granted) => {
      if (granted) {
        say('Allowed. Reloading the device view…');
        answer('consent/granted');
      } else {
        say('Not allowed. The device view stays as it is.');
      }
    },
    () => say('Chrome did not allow the request. Try again from the device view.'),
  );
});

document.getElementById('decline')?.addEventListener('click', () => answer('consent/declined'));

if (tabId === null) say('This page was opened without a device view to return to. You can close it.');
