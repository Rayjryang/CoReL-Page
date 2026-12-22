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

const overview = document.querySelector(".overview");
const tasks = Array.from(overview.querySelectorAll("[data-task]"));
const replay = document.getElementById("replay");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let stepTimer;
let overviewObserver;

function setReconstruction(button, shown) {
  button.setAttribute("aria-pressed", String(shown));
  for (const region of overview.querySelectorAll('[data-target="' + button.dataset.task + '"]')) {
    region.classList.toggle("covered", !shown);
  }
}

function stopSequence() {
  overviewObserver?.disconnect();
  clearTimeout(stepTimer);
}

function playSequence() {
  stopSequence();
  for (const task of tasks) setReconstruction(task, false);
  let next = 0;
  function revealNext() {
    setReconstruction(tasks[next], true);
    next += 1;
    if (next < tasks.length) stepTimer = setTimeout(revealNext, 950);
  }
  stepTimer = setTimeout(revealNext, 850);
}

for (const task of tasks) {
  task.disabled = false;
  task.addEventListener("click", () => {
    stopSequence();
    setReconstruction(task, task.getAttribute("aria-pressed") !== "true");
  });
}
replay.hidden = false;
replay.addEventListener("click", playSequence);
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  overviewObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.intersectionRatio >= 0.5)) playSequence();
  }, { threshold: 0.5 });
  overviewObserver.observe(document.getElementById("chart-stage"));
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
    if (link.dataset.renderView) {
      renderRadios.find(radio => radio.value === link.dataset.renderView).click();
    }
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
