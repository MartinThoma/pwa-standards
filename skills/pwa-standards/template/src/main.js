// Entry point: wires the app's UI to its model, and the generic install and update modules.

import { startInstallButton } from "./install.js";
import { addToTally, createTally, parseTally } from "./model.js";
import { showToast } from "./toast.js";
import { describeVersion, startUpdates } from "./update.js";

const STORAGE_KEY = "tally";
const $ = (id) => document.getElementById(id);

let tally = parseTally(localStorage.getItem(STORAGE_KEY));

function renderTally() {
  $("count").textContent = String(tally.count);
  $("minus").disabled = tally.count === 0;
}

function changeTally(next) {
  tally = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tally));
  renderTally();
}

$("plus").addEventListener("click", () => changeTally(addToTally(tally, 1)));
$("minus").addEventListener("click", () => changeTally(addToTally(tally, -1)));
$("reset").addEventListener("click", () => changeTally(createTally()));

let install = null;
const updates = startUpdates({
  // Everything is saved as it changes, so an update may reload at any time. An app with unsaved
  // work returns true here while that work is open; the update then waits for the user.
  isBusy: () => false,
  confirmLoss: () => true,
  onChange: (status) => {
    install?.refresh();
    $("version").textContent = `Version ${describeVersion(status.current)}`;
  },
  toast: showToast,
});
install = startInstallButton({ button: $("install"), dialog: $("install-dialog"), toast: showToast, updates });

renderTally();
// For the browser test and debugging; not used by the app itself.
window.app = { getTally: () => tally };
