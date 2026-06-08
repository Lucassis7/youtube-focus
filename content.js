(() => {
  "use strict";

  const SUBSCRIPTIONS_URL =
    "https://www.youtube.com/feed/subscriptions";

  async function safeGet(keys) {
    try {
      return await chrome.storage.local.get(
        keys
      );
    } catch {
      return {};
    }
  }

  async function safeSet(data) {
    try {
      await chrome.storage.local.set(
        data
      );
    } catch {}
  }

  try {
    chrome.storage.onChanged.addListener(
      (changes, areaName) => {
        if (
          areaName === "local" &&
          changes.enabled &&
          changes.enabled.oldValue !==
            changes.enabled.newValue
        ) {
          location.reload();
        }
      }
    );
  } catch (error) {
    console.warn(error);
  }

  async function getSettings() {
    const settings =
      await safeGet([
        "enabled",
        "blockedCount",
      ]);

    return {
      enabled:
        settings.enabled ?? true,
      blockedCount:
        settings.blockedCount ?? 0,
    };
  }

  async function incrementCounter() {
    const data =
      await safeGet([
        "blockedCount",
      ]);

    await safeSet({
      blockedCount:
        (data.blockedCount || 0) + 1,
    });
  }

  async function redirectToSubscriptions() {
    await incrementCounter();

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

  async function redirectHome() {
    if (isHomePage()) {
      await redirectToSubscriptions();
    }
  }

  async function blockShorts() {
    if (isShortsPage()) {
      await redirectToSubscriptions();
    }
  }

  async function blockExplore() {
    if (isExplorePage()) {
      await redirectToSubscriptions();
    }
  }

  function removeRecommendations() {
    const selectors = [
      "#secondary",
      "ytd-watch-next-secondary-results-renderer",
      ".ytp-ce-element",
      ".ytp-endscreen-content",
    ];

    selectors.forEach(
      (selector) => {
        document
          .querySelectorAll(
            selector
          )
          .forEach(
            (element) => {
              element.style.display =
                "none";
            }
          );
      }
    );
  }

  function removeShortsElements() {
    const selectors = [
      "ytd-reel-shelf-renderer",
      "ytd-rich-section-renderer",
      'a[href="/shorts"]',
      '[title="Shorts"]',
    ];

    selectors.forEach(
      (selector) => {
        document
          .querySelectorAll(
            selector
          )
          .forEach(
            (element) => {
              element.style.display =
                "none";
            }
          );
      }
    );
  }

  async function run() {
    const settings =
      await getSettings();

    if (!settings.enabled) {
      return;
    }

    await redirectHome();

    await blockShorts();

    await blockExplore();

    removeRecommendations();

    removeShortsElements();
  }

  run().catch(console.error);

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

        setTimeout(() => {
          run().catch(
            console.error
          );
        }, 500);
      }
    });

  function startObserver() {
    if (!document.body) {
      setTimeout(
        startObserver,
        100
      );

      return;
    }

    observer.observe(
      document.body,
      {
        childList: true,
        subtree: true,
      }
    );
  }

  startObserver();

  setInterval(() => {
    getSettings()
      .then((settings) => {
        if (
          settings.enabled
        ) {
          removeRecommendations();

          removeShortsElements();
        }
      })
      .catch(() => {});
  }, 2000);
})();