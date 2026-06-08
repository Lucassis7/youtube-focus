(() => {
  "use strict";

  const SUBSCRIPTIONS_URL =
    "https://www.youtube.com/feed/subscriptions";

  async function getSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get(
        ["enabled", "blockedCount"],
        (data) => {
          resolve({
            enabled: data.enabled ?? true,
            blockedCount: data.blockedCount ?? 0,
          });
        }
      );
    });
  }

  function incrementCounter() {
    chrome.storage.local.get(
      ["blockedCount"],
      (data) => {
        chrome.storage.local.set({
          blockedCount:
            (data.blockedCount || 0) + 1,
        });
      }
    );
  }

  function redirectToSubscriptions() {
    incrementCounter();

    location.replace(
      SUBSCRIPTIONS_URL
    );
  }

  function isHomePage() {
    return (
      location.pathname === "/" &&
      !location.search
    );
  }

  function isShortsPage() {
    return location.pathname.startsWith(
      "/shorts"
    );
  }

  function isExplorePage() {
    return (
      location.pathname.includes(
        "/feed/explore"
      ) ||
      location.pathname.includes(
        "/feed/trending"
      )
    );
  }

  function redirectHome() {
    if (isHomePage()) {
      redirectToSubscriptions();
    }
  }

  function blockShorts() {
    if (isShortsPage()) {
      redirectToSubscriptions();
    }
  }

  function blockExplore() {
    if (isExplorePage()) {
      redirectToSubscriptions();
    }
  }

  function removeRecommendations() {
    const selectors = [
      "#secondary",
      "ytd-watch-next-secondary-results-renderer",
      ".ytp-ce-element",
      ".ytp-endscreen-content",
    ];

    selectors.forEach((selector) => {
      document
        .querySelectorAll(selector)
        .forEach((element) => {
          element.style.display =
            "none";
        });
    });
  }

  function removeShortsElements() {
    const selectors = [
      "ytd-reel-shelf-renderer",
      "ytd-rich-section-renderer",
      'a[href="/shorts"]',
      '[title="Shorts"]',
    ];

    selectors.forEach((selector) => {
      document
        .querySelectorAll(selector)
        .forEach((element) => {
          element.style.display =
            "none";
        });
    });
  }

  async function run() {
    const settings =
      await getSettings();

    if (!settings.enabled) {
      return;
    }

    redirectHome();

    blockShorts();

    blockExplore();

    removeRecommendations();

    removeShortsElements();
  }

  run();

  setInterval(run, 1000);

  let currentUrl =
    location.href;

  const observer =
    new MutationObserver(() => {
      if (
        currentUrl !==
        location.href
      ) {
        currentUrl =
          location.href;

        setTimeout(run, 300);
      }
    });

  observer.observe(
    document.body,
    {
      childList: true,
      subtree: true,
    }
  );

  chrome.storage.onChanged.addListener(
    (changes, areaName) => {
      if (
        areaName === "local" &&
        changes.enabled
      ) {
        location.reload();
      }
    }
  );
})();