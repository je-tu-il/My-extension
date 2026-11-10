function sendBackground(action) {
  return new Promise(resolve => {
    chrome.runtime.sendMessage({action}, resp => resolve(resp));
  });
}

document.getElementById('clear-history').addEventListener('click', async () => {
  await sendBackground('clearAllHistory');
  window.close();
});

document.getElementById('clear-downloads').addEventListener('click', async () => {
  await sendBackground('clearDownloads');
  window.close();
});

document.getElementById('clear-cookies').addEventListener('click', async () => {
  await sendBackground('clearCookies');
  window.close();
});

document.getElementById('refresh-notifs').addEventListener('click', async () => {
  const resp = await sendBackground('getNotifs');
  if (resp) {
    document.getElementById('yt-count').textContent = resp.youtube ?? '—';
    document.getElementById('ig-count').textContent = resp.instagram ?? '—';
  }
});