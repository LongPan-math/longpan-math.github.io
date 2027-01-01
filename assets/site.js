"use strict";

const navigation = [...document.querySelectorAll("[data-section]")];
const sections = navigation.map(link => document.getElementById(link.dataset.section));

function markSection() {
  const offset = document.querySelector(".masthead").offsetHeight + 45;
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= offset) current = section;
  }
  const last = sections[sections.length - 1];
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom && (window.scrollY > 1 || location.hash === "#" + last.id)) current = last;
  for (const link of navigation) {
    if (link.dataset.section === current.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

let scheduled = false;
function scheduleMark() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    markSection();
  });
}
window.addEventListener("scroll", scheduleMark, { passive: true });
window.addEventListener("resize", scheduleMark);
window.addEventListener("hashchange", scheduleMark);
window.addEventListener("load", scheduleMark);
window.addEventListener("pageshow", scheduleMark);
markSection();

const filters = document.querySelector(".filters");
const papers = [...document.querySelectorAll("[data-kind]")];
const filterStatus = document.querySelector("[data-filter-status]");
filters.hidden = false;
filters.addEventListener("click", event => {
  const choice = event.target.closest("[data-filter]");
  if (!choice) return;
  let count = 0;
  for (const paper of papers) {
    paper.hidden = choice.dataset.filter !== "all" && choice.dataset.filter !== paper.dataset.kind;
    if (!paper.hidden) count++;
  }
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button === choice));
  }
  filterStatus.textContent = count === 1 ? "1 paper shown" : count + " papers shown";
  scheduleMark();
});

for (const button of document.querySelectorAll("[data-copy]")) {
  button.hidden = false;
  button.addEventListener("click", async () => {
    const box = button.closest(".citation-box");
    const code = box.querySelector("code");
    const status = box.querySelector("[role=status]");
    let copied = false;
    try {
      await navigator.clipboard.writeText(code.textContent);
      copied = true;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      try { copied = document.execCommand("copy"); } catch { /* Text remains selected. */ }
      if (copied) selection.removeAllRanges();
    }
    if (copied) status.textContent = "Copied";
    else status.textContent = "Text selected. Use your device’s copy command.";
  });
}

document.addEventListener("toggle", event => {
  const details = event.target;
  if (details.matches("details.citation") && !details.open) {
    details.querySelector("[role=status]").textContent = "";
  }
  scheduleMark();
}, true);
