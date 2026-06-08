chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    blockedCount: 0
  });
});