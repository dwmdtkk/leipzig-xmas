"use strict";

const PATTERN_ALLOWED_CHARS = /^[A-Za-z0-9\-._~:/?#[\]@!$&'()+,;=%*]+$/;
const PATTERN_SCHEME = /^(https?|\*):\/\//;
const MAX_PATTERN_LENGTH = 2048;
const MAX_RULES = 100;

function validatePattern(raw) {
  const pattern = raw.trim();

  if (!pattern) {
    return { error: "Bitte ein Muster eingeben." };
  }
  if (pattern.length > MAX_PATTERN_LENGTH) {
    return { error: `Das Muster ist zu lang (maximal ${MAX_PATTERN_LENGTH} Zeichen).` };
  }
  if (!PATTERN_SCHEME.test(pattern)) {
    return { error: "Das Muster muss mit http://, https:// oder *:// beginnen." };
  }
  const illegal = [...pattern].filter((ch) => !PATTERN_ALLOWED_CHARS.test(ch));
  if (illegal.length > 0) {
    const shown = [...new Set(illegal)].map((ch) => `"${ch}"`).join(", ");
    return { error: `Unzulässige Zeichen im Muster: ${shown}` };
  }
  if (pattern.includes(" ")) {
    return { error: "Leerzeichen sind im Muster nicht erlaubt." };
  }

  let regex;
  try {
    regex = new RegExp(patternToRegexSource(pattern));
  } catch {
    return { error: "Das Muster ergibt keinen gültigen Ausdruck." };
  }

  const sample = pattern.replace(/\*/g, "probe");
  if (!regex.test(sample)) {
    return { error: "Das Muster kann nie passen – bitte Aufbau prüfen." };
  }

  return { value: pattern };
}

function validateTarget(raw) {
  const target = raw.trim();

  if (!target) {
    return { error: "Bitte eine Ziel-URL eingeben." };
  }
  if (/[\s<>"'`\\^{}|]/.test(target)) {
    return { error: "Die Ziel-URL enthält unzulässige Zeichen (Leerzeichen oder Steuerzeichen wie < > \" ' ` \\ ^ { } |)." };
  }

  let url;
  try {
    url = new URL(target);
  } catch {
    return { error: "Das ist keine gültige URL. Beispiel: https://example.org/ersatz.svg" };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { error: `Nur http und https sind erlaubt (nicht ${url.protocol}).` };
  }
  if (!url.hostname) {
    return { error: "In der Ziel-URL fehlt der Hostname." };
  }
  if (url.username || url.password) {
    return { error: "Zugangsdaten in der URL (user:pass@host) sind nicht erlaubt." };
  }

  return { value: url.href };
}

function patternToRegexSource(pattern) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  return escaped.replace(/\*/g, ".*");
}

async function loadRules() {
  const { rules = [] } = await browser.storage.local.get("rules");
  return rules;
}

async function saveRules(rules) {
  await browser.storage.local.set({ rules });
}

function createRuleElement(rule, index) {
  const li = document.createElement("li");
  if (rule.enabled === false) {
    li.classList.add("disabled");
  }

  const row = document.createElement("div");
  row.className = "rule-row";

  const text = document.createElement("div");
  text.className = "text";

  const patternDiv = document.createElement("div");
  patternDiv.className = "rule-pattern";
  patternDiv.textContent = rule.pattern;

  const targetDiv = document.createElement("div");
  targetDiv.className = "rule-pattern";
  targetDiv.innerHTML = '<span class="rule-arrow">→</span> ';
  targetDiv.appendChild(document.createTextNode(rule.target));

  text.appendChild(patternDiv);
  text.appendChild(targetDiv);

  const toggle = document.createElement("button");
  toggle.textContent = rule.enabled === false ? "Aktivieren" : "Deaktivieren";
  toggle.addEventListener("click", async () => {
    const rules = await loadRules();
    rules[index].enabled = rules[index].enabled === false;
    await saveRules(rules);
    render();
  });

  const remove = document.createElement("button");
  remove.textContent = "Löschen";
  remove.setAttribute("aria-label", "Regel löschen");
  remove.addEventListener("click", async () => {
    const rules = await loadRules();
    rules.splice(index, 1);
    await saveRules(rules);
    render();
  });

  row.appendChild(text);
  row.appendChild(toggle);
  row.appendChild(remove);
  li.appendChild(row);
  return li;
}

async function render() {
  const rules = await loadRules();
  const list = document.getElementById("rule-list");
  const emptyHint = document.getElementById("empty-hint");

  list.replaceChildren();
  rules.forEach((rule, index) => {
    list.appendChild(createRuleElement(rule, index));
  });
  emptyHint.hidden = rules.length > 0;
}

function setError(id, message) {
  document.getElementById(id).textContent = message || "";
}

document.getElementById("add").addEventListener("click", async () => {
  setError("pattern-error", "");
  setError("target-error", "");
  document.getElementById("status").textContent = "";

  const patternResult = validatePattern(document.getElementById("pattern").value);
  setError("pattern-error", patternResult.error);

  const targetResult = validateTarget(document.getElementById("target").value);
  setError("target-error", targetResult.error);

  if (patternResult.error || targetResult.error) {
    return;
  }

  const rules = await loadRules();
  if (rules.length >= MAX_RULES) {
    setError("pattern-error", `Maximal ${MAX_RULES} Regeln möglich.`);
    return;
  }
  if (rules.some((r) => r.pattern === patternResult.value && r.target === targetResult.value)) {
    setError("pattern-error", "Diese Regel existiert bereits.");
    return;
  }

  rules.push({ pattern: patternResult.value, target: targetResult.value, enabled: true });
  await saveRules(rules);

  document.getElementById("pattern").value = "";
  document.getElementById("target").value = "";
  document.getElementById("status").textContent = "Regel gespeichert.";
  render();
});

render();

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
