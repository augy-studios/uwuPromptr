// What is liquid glass here: the edge trays and their bars, the toast, the
// update bar, the screenshot bar, the windows and the remote's editing notice.
// The remote's panels are content, so they stay plain.

import { startGlass } from "./glass-page.js";

startGlass({
  lens: [".topbar", ".transport", ".glass-btn", ".tray-tab", ".toast", ".update-notice",
    ".bug-shot-bar", ".modal", ".editing-lock-card"],
  // The prompter's stage fills the screen with the script.
  shapes: !document.body.classList.contains("page-prompter"),
});
