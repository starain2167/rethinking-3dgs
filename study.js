(() => {
  const data = window.RETHINKING_BENCHMARK;
  if (data && data.cases.length) {
    const taskSelect = document.getElementById("bench-task");
    const datasetSelect = document.getElementById("bench-dataset");
    const caseSelect = document.getElementById("bench-case");
    const scoreBody = document.getElementById("bench-scores");
    const unique = items => [...new Set(items)];
    const caseLabel = entry => [entry.scene, entry.views ? entry.views + " views" : "", entry.condition].filter(Boolean).join(" · ");
    let cases = [];
    function fill(select, values) {
      select.replaceChildren(...values.map(value => new Option(value, value)));
    }
    function renderScores() {
      const entry = cases[caseSelect.selectedIndex];
      const statuses = new Set();
      const resultRows = entry.scores.map(([methodId, statusId, psnr, ssim, lpips]) => {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.scope = "row";
        const method = data.methods[methodId];
        th.textContent = method;
        const status = data.statuses[statusId];
        statuses.add(status);
        if (status !== "measured") {
          const flag = document.createElement("small");
          flag.textContent = status === "failed (worst score assigned)" ? "Failed run" : "Not evaluated";
          th.append(flag);
        }
        if (method === "Recovered inputs + standard 3DGS") tr.classList.add("benchmark-recovered");
        tr.append(th);
        for (const value of [psnr, ssim, lpips]) {
          const td = document.createElement("td");
          td.textContent = value || "—";
          tr.append(td);
        }
        return tr;
      });
      scoreBody.replaceChildren(...resultRows);
      const description = entry.task + ", " + entry.dataset + ", " + caseLabel(entry);
      document.getElementById("bench-caption").textContent = "End-to-end scores for " + description;
      document.getElementById("bench-status").textContent = "Showing " + description;
      document.getElementById("bench-flags").textContent = [
        statuses.has("failed (worst score assigned)") ? "A failed run receives the worst score for each metric on this configuration, excluding the COLMAP reference." : "",
        statuses.has("not evaluated") ? "A dash means the method was not evaluated for this configuration." : ""
      ].filter(Boolean).join(" ");
    }
    function setCases(preferred) {
      cases = data.cases.filter(entry => entry.task === taskSelect.value && entry.dataset === datasetSelect.value);
      fill(caseSelect, cases.map(caseLabel));
      if (preferred && cases.some(entry => caseLabel(entry) === preferred)) caseSelect.value = preferred;
      renderScores();
    }
    function setDatasets(preferred) {
      fill(datasetSelect, unique(data.cases.filter(entry => entry.task === taskSelect.value).map(entry => entry.dataset)));
      if (preferred) datasetSelect.value = preferred;
    }
    fill(taskSelect, unique(data.cases.map(entry => entry.task)));
    setDatasets("DTU");
    setCases("scan38 · 3 views");
    taskSelect.addEventListener("change", () => { setDatasets(); setCases(); });
    datasetSelect.addEventListener("change", () => setCases());
    caseSelect.addEventListener("change", renderScores);
  } else {
    document.getElementById("scene-results").hidden = true;
  }
})();

const copyCitation = document.getElementById("copy-citation");
copyCitation.hidden = false;
copyCitation.addEventListener("click", async () => {
  const code = document.querySelector("#cite code");
  const status = document.getElementById("copy-status");
  try {
    await navigator.clipboard.writeText(code.textContent);
    status.textContent = "Copied.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    if (document.execCommand("copy")) {
      selection.removeAllRanges();
      status.textContent = "Copied.";
    } else {
      status.textContent = "Citation selected. Use your device’s copy command.";
    }
  }
});
