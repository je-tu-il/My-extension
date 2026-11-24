const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const script = readFileSync(join(__dirname, '../popup.js'), 'utf8');

function openPopup(sendMessage) {
  const elements = Object.fromEntries(
    ['clear-history', 'clear-downloads', 'clear-cookies', 'refresh-notifs', 'notification-status', 'yt-count', 'ig-count']
      .map(id => [id, {
        textContent: '',
        disabled: false,
        addEventListener(type, callback) { this[type] = callback; },
      }]),
  );
  const document = { getElementById: id => elements[id] };
  vm.runInNewContext(script, { document, chrome: { runtime: { sendMessage } } });
  return elements;
}

test('actualiser affiche les compteurs, y compris zéro, puis réactive la commande', async () => {
  let respond;
  const elements = openPopup((message, callback) => {
    assert.equal(message.action, 'getNotifs');
    respond = callback;
  });
  const refresh = elements['refresh-notifs'];
  const pending = refresh.click();
  assert.equal(refresh.disabled, true);
  respond({ youtube: 0, instagram: 4 });
  await pending;
  assert.equal(elements['yt-count'].textContent, 0);
  assert.equal(elements['ig-count'].textContent, 4);
  assert.equal(refresh.disabled, false);
});

test('un service indisponible affiche un état compréhensible', async () => {
  const elements = openPopup((_, respond) => respond({ error: 'network' }));
  await elements['refresh-notifs'].click();
  assert.match(elements['notification-status'].textContent, /indisponibles/);
  assert.equal(elements['refresh-notifs'].disabled, false);
});
