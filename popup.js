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

const refresh = document.getElementById('refresh-notifs');
const notificationStatus = document.getElementById('notification-status');

refresh.addEventListener('click', async () => {
  refresh.disabled = true;
  notificationStatus.textContent = 'Actualisation en cours…';
  try {
    const counts = await sendBackground('getNotifs');
    if (!counts || counts.error) {
      notificationStatus.textContent = 'Les notifications sont indisponibles.';
      return;
    }
    document.getElementById('yt-count').textContent = counts.youtube ?? '—';
    document.getElementById('ig-count').textContent = counts.instagram ?? '—';
    notificationStatus.textContent = 'Compteurs actualisés.';
  } finally {
    refresh.disabled = false;
  }
});
