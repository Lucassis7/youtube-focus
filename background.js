chrome.runtime.onInstalled.addListener(
  async () => {
    try {
      const settings =
        await chrome.storage.local.get([
          "enabled",
          "blockedCount",
        ]);

      const updates = {};

      if (
        settings.enabled ===
        undefined
      ) {
        updates.enabled = true;
      }

      if (
        settings.blockedCount ===
        undefined
      ) {
        updates.blockedCount = 0;
      }

      if (
        Object.keys(updates).length
      ) {
        await chrome.storage.local.set(
          updates
        );
      }
    } catch (error) {
      console.error(
        "YouTube Focus: initialization error",
        error
      );
    }
  }
);