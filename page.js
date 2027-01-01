// Add each URL when its resource goes public.
const paperUrl = "https://openreview.net/pdf?id=zzIy1nkiUn";
const huggingFaceUrl = "";
for (const [id, url] of [["paper-link", paperUrl], ["hf-link", huggingFaceUrl]]) {
  if (!url) continue;
  const resource = document.getElementById(id);
  resource.href = url;
  resource.removeAttribute("aria-disabled");
  resource.classList.replace("pending", "resource-ready");
  resource.querySelector("small").hidden = true;
}

const researchMenu = document.querySelector(".research-menu");
document.addEventListener("click", event => {
  if (!researchMenu.contains(event.target)) researchMenu.open = false;
});
researchMenu.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    researchMenu.open = false;
    researchMenu.querySelector("summary").focus();
  }
});

const video = document.getElementById("overview-video");
const playButton = document.querySelector(".play-overview");
const videoLink = document.querySelector(".video-link");
if (video.canPlayType("video/mp4")) {
  video.controls = false;
  playButton.hidden = videoLink.hidden = false;
  const playOverview = () => {
    const bounds = video.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      video.scrollIntoView({ block: "center" });
    }
    playButton.hidden = true;
    video.controls = true;
    video.focus({ preventScroll: true });
    video.play().catch(() => {
      if (video.paused && !video.error) {
        video.controls = false;
        playButton.hidden = false;
      }
    });
  };
  playButton.addEventListener("click", playOverview);
  videoLink.addEventListener("click", playOverview);
}

const reveal = document.getElementById("reveal");
const target = document.getElementById("target-value");
const hint = document.getElementById("plot-hint");
function showValue(visible) {
  target.textContent = visible ? "17.80%" : "?";
  target.classList.toggle("masked", !visible);
  hint.textContent = visible ? "China’s value is 17.80%." : "Can you infer China’s missing value?";
  reveal.textContent = visible ? "Hide value" : "Reveal value";
  reveal.setAttribute("aria-expanded", String(visible));
}
showValue(false);
reveal.setAttribute("aria-controls", "target-value");
reveal.hidden = false;
reveal.addEventListener("click", () => showValue(target.classList.contains("masked")));

for (const tabList of document.querySelectorAll(".task-tabs")) {
  const tabs = Array.from(tabList.querySelectorAll("button"));
  function selectTab(selected) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.dataset.panel).hidden = !active;
    }
  }
  tabList.setAttribute("role", "tablist");
  for (const [index, tab] of tabs.entries()) {
    const panel = document.getElementById(tab.dataset.panel);
    tab.id = "tab-" + panel.id;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", event => {
      const destinations = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      if (!(event.key in destinations)) return;
      event.preventDefault();
      const next = tabs[destinations[event.key]];
      selectTab(next);
      next.focus();
    });
  }
  selectTab(tabs[0]);
  tabList.hidden = false;
}

for (const link of document.querySelectorAll("[data-demo-tab]")) {
  link.addEventListener("click", () => {
    document.getElementById("tab-" + link.dataset.demoTab).click();
  });
}

const renderChoices = document.getElementById("render-choices");
const renderRadios = Array.from(renderChoices.querySelectorAll("input"));
function updateRendering() {
  for (const radio of renderRadios) {
    document.getElementById("demo-view-" + radio.value).hidden = !radio.checked;
  }
}
renderChoices.addEventListener("change", updateRendering);
updateRendering();
renderChoices.hidden = false;

const synthChoices = document.getElementById("synth-choices");
const overlay = document.getElementById("synth-overlay");
const stage = document.getElementById("synth-stage");
const slider = document.getElementById("synth-reveal");
const endLabel = document.getElementById("synth-end");
function updateWipe() {
  stage.style.setProperty("--revealed", slider.value + "%");
  slider.setAttribute("aria-valuetext", slider.value + "% " + endLabel.textContent + " visible");
}
function updateSynthesis() {
  const view = synthChoices.querySelector("input:checked").value;
  const isReference = view === "reference";
  overlay.src = overlay.dataset[view];
  overlay.alt = isReference ? "Original illustration of a red and yellow charging station." : "CoReL’s reconstructed illustration of charging equipment.";
  endLabel.textContent = isReference ? "Reference" : "CoReL output";
  updateWipe();
}
slider.addEventListener("input", updateWipe);
synthChoices.addEventListener("change", updateSynthesis);
updateSynthesis();
stage.querySelector(".wipe-line").hidden = false;
synthChoices.hidden = false;
document.getElementById("wipe-control").hidden = false;

const copyButton = document.getElementById("copy-bibtex");
const copyLabel = copyButton.querySelector("span");
const entry = document.getElementById("bibtex-entry");
let resetCopyLabel;
copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(entry.textContent);
    copyLabel.textContent = "Copied!";
  } catch {
    window.getSelection().selectAllChildren(entry);
    copyLabel.textContent = "Copy manually";
  }
  clearTimeout(resetCopyLabel);
  resetCopyLabel = setTimeout(() => { copyLabel.textContent = "Copy BibTeX"; }, 2500);
});
