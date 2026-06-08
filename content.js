(function () {
  "use strict";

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

  function redirectHome() {
    const isHome =
      location.pathname === "/" &&
      !location.search;

    if (isHome) {
      incrementCounter();

      location.replace(
        "https://www.youtube.com/feed/subscriptions"
      );
    }
  }

  function blockShorts() {
    if (
      location.pathname.startsWith(
        "/shorts"
      )
    ) {
      incrementCounter();

      location.replace(
        "https://www.youtube.com/feed/subscriptions"
      );
    }
  }

  function blockExplore() {
    if (
      location.pathname.includes(
        "/feed/explore"
      )
    ) {
      incrementCounter();

      location.replace(
        "https://www.youtube.com/feed/subscriptions"
      );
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
        .forEach((el) => {
          el.style.display = "none";
        });
    });
  }

  function run() {
    redirectHome();

    blockShorts();

    blockExplore();

    removeRecommendations();
  }

  run();

  setInterval(run, 1000);

  let currentUrl = location.href;

  const observer =
    new MutationObserver(() => {
      if (
        currentUrl !== location.href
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
})();