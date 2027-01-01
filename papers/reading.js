"use strict";

const copyButton = document.querySelector("[data-copy]");
const block = document.querySelector(".citation-box code");
const message = document.querySelector(".copy-status");

if (copyButton && block && message) {
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(block.textContent);
      message.textContent = "Copied";
    } catch {
      const selected = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(block);
      selected.removeAllRanges();
      selected.addRange(range);
      message.textContent = "Text selected. Use your device’s copy command.";
    }
  });
  copyButton.closest("details").addEventListener("toggle", () => {
    message.textContent = "";
  });
}
