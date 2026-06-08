const counter =
  document.getElementById("counter");

const toggle =
  document.getElementById("toggle");

const status =
  document.getElementById("status");

chrome.storage.local.get(
  ["blockedCount", "enabled"],
  (data) => {

    counter.textContent =
      data.blockedCount || 0;

    toggle.checked =
      data.enabled ?? true;

    updateLabel();
  }
);

toggle.addEventListener(
  "change",
  () => {

    chrome.storage.local.set({
      enabled: toggle.checked
    });

    updateLabel();
  }
);

function updateLabel() {

  status.textContent =
    toggle.checked
      ? "Proteção Ativada"
      : "Proteção Desativada";
}