// background service worker
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === 'clearAllHistory') {
    chrome.browsingData.remove({since: 0}, {history: true}, () => sendResponse({ok: true}));
    return true;
  }

  if (msg.action === 'clearDownloads') {
    // erase download history
    chrome.downloads.erase({}, () => sendResponse({ok: true}));
    return true;
  }

  if (msg.action === 'clearCookies') {
    chrome.browsingData.remove({since: 0}, {cookies: true}, () => sendResponse({ok: true}));
    return true;
  }

  if (msg.action === 'getNotifs') {
    // execute content scripts on youtube and instagram to fetch counts
    Promise.all([
      getNotificationsFromOrigin('https://www.youtube.com', 'getYouTubeNotifications'),
      getNotificationsFromOrigin('https://www.instagram.com', 'getInstagramNotifications')
    ]).then(results => {
      sendResponse({youtube: results[0], instagram: results[1]});
    }).catch(err => sendResponse({error: String(err)}));

    return true;
  }
});

function getNotificationsFromOrigin(origin, funcName) {
  return new Promise((resolve, reject) => {
    chrome.tabs.create({url: origin, active: false}, tab => {
      if (!tab || !tab.id) return reject('no_tab');
      // wait for complete
      chrome.tabs.onUpdated.addListener(function listener(tabId, info) {
        if (tabId === tab.id && info.status === 'complete') {
          chrome.scripting.executeScript({
            target: {tabId: tab.id},
            func: (fnName) => {
              // In page context: try to run
              try {
                return window[fnName] ? window[fnName]() : null;
              } catch (e) {
                return {error: String(e)};
              }
            },
            args: [funcName]
          }, (results) => {
            chrome.tabs.remove(tab.id);
            chrome.tabs.onUpdated.removeListener(listener);
            if (!results || !results[0]) return resolve(null);
            resolve(results[0].result);
          });
        }
      });

      // inject helper functions that will be available on the page as window.getYouTubeNotifications / window.getInstagramNotifications
      chrome.scripting.executeScript({
        target: {tabId: tab.id},
        func: () => {
          window.getYouTubeNotifications = function() {
            // Try multiple selectors to find the badge
            const candidates = [
              document.querySelector('#notification-count'),
              document.querySelector('yt-icon-button#notification-button tp-yt-paper-badge'),
              document.querySelector('ytd-topbar-menu-button-renderer tp-yt-paper-badge'),
              document.querySelector('ytd-bell-icon-renderer tp-yt-paper-badge')
            ];
            for (const el of candidates) {
              if (!el) continue;
              const txt = (el.textContent || el.innerText || '').trim();
              const n = parseInt(txt.replace(/[^0-9]/g, ''));
              if (!isNaN(n)) return n;
            }
            // fallback: look for any badge-like element
            const badges = Array.from(document.querySelectorAll('tp-yt-paper-badge, .badge, .yt-badge, #notification-count'));
            for (const b of badges) {
              const n = parseInt((b.textContent||'').replace(/[^0-9]/g, ''));
              if (!isNaN(n)) return n;
            }
            return 0;
          };

          window.getInstagramNotifications = function() {
            // Try multiple selectors used on Instagram web
            // 1) link to activity page
            const activityLink = document.querySelector('a[href="/accounts/activity/"]');
            if (activityLink) {
              const badge = activityLink.querySelector('span');
              if (badge) {
                const n = parseInt((badge.textContent||'').replace(/[^0-9]/g, ''));
                if (!isNaN(n)) return n;
              }
            }

            // 2) look for any red dot with number near the heart icon
            const svgHeart = document.querySelector('svg[aria-label="Activity Feed"], svg[aria-label="Activity"]');
            if (svgHeart) {
              // find sibling badge
              const badge = svgHeart.closest('a')?.querySelector('span');
              if (badge) {
                const n = parseInt((badge.textContent||'').replace(/[^0-9]/g, ''));
                if (!isNaN(n)) return n;
              }
            }

            // 3) search for any element with role='link' that contains numeric badge
            const els = Array.from(document.querySelectorAll('span, div'));
            for (const el of els) {
              const txt = (el.textContent||'').trim();
              if (/^\d+$/.test(txt)) return parseInt(txt);
            }

            return 0;
          };
        }
      }, () => {});
    });
  });
}