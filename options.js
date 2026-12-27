// ------------------------------------------------------------------
// Dauerhafter Datei-Austausch: Export als links.json, Import mit
// vollstaendiger Validierung jedes Eintrags.
// ------------------------------------------------------------------

document.getElementById("export").addEventListener("click", async () => {
  const rules = await loadRules();
  const blob = new Blob([JSON.stringify(rules, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "links.json";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  document.getElementById("status").textContent =
    `${rules.length} Regel(n) als links.json exportiert.`;
});

document.getElementById("import-file").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  setError("import-error", "");

  if (!file) {
    return;
  }

  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data)) {
      throw new Error("Die Datei enthaelt keine Regel-Liste (Array erwartet).");
    }
    if (data.length > MAX_RULES) {
      throw new Error(`Die Datei enthaelt ${data.length} Eintraege, maximal ${MAX_RULES} moeglich.`);
    }

    const rules = await loadRules();
    let imported = 0;
    let duplicates = 0;
    let invalid = 0;

    for (const entry of data) {
      const patternResult = validatePattern(String((entry && entry.pattern) || ""));
      const targetResult = validateTarget(String((entry && entry.target) || ""));
      if (patternResult.error || targetResult.error) {
        invalid += 1;
        continue;
      }
      if (rules.some((r) => r.pattern === patternResult.value && r.target === targetResult.value)) {
        duplicates += 1;
        continue;
      }
      if (rules.length >= MAX_RULES) {
        invalid += 1;
        continue;
      }
      rules.push({
        pattern: patternResult.value,
        target: targetResult.value,
        enabled: entry && entry.enabled !== false
      });
      imported += 1;
    }

    await saveRules(rules);
    await render();
    document.getElementById("status").textContent =
      `Import abgeschlossen: ${imported} neu, ${duplicates} Duplikat(e), ${invalid} ungueltig uebersprungen.`;
  } catch (error) {
    setError("import-error", `Import fehlgeschlagen: ${error.message}`);
  }
});
