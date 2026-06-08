chrome.storage.local.get(
  ["blockedCount"],
  (result) => {
    document.getElementById("counter").textContent =
      result.blockedCount || 0;
  }
);