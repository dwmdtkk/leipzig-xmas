"use strict";

const DYNAMIC_RULE_BASE_ID = 1000;
const RULE_PRIORITY = 10;
const RESOURCE_TYPES = [
  "image",
  "media",
  "other",
  "sub_frame",
  "stylesheet",
  "script",
  "xmlhttprequest"
];

function patternToRegexSource(pattern) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  return escaped.replace(/\*/g, ".*");
}

function hostnameOf(urlString) {
  try {
    return new URL(urlString).hostname;
  } catch {
    return null;
  }
}

async function syncDynamicRules() {
  const { rules = [] } = await browser.storage.local.get("rules");

  const existing = await browser.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = existing.map((rule) => rule.id);

  const addRules = [];
  let slot = 0;
  for (const rule of rules) {
    if (rule.enabled === false) {
      continue;
    }
    addRules.push({
      id: DYNAMIC_RULE_BASE_ID + slot,
      priority: RULE_PRIORITY,
      action: {
        type: "redirect",
        redirect: { url: rule.target }
      },
      condition: {
        regexFilter: patternToRegexSource(rule.pattern),
        excludedInitiatorDomains: [hostnameOf(rule.target)].filter(Boolean),
        resourceTypes: RESOURCE_TYPES
      }
    });
    slot += 1;
  }

  await browser.declarativeNetRequest.updateDynamicRules({
    removeRuleIds,
    addRules
  });
}

// ------------------------------------------------------------------
// Permanente Link-Einbindung: links.json aus dem Addon-Paket wird
// beim Start gelesen und dauerhaft mit den gespeicherten Regeln
// verschmolzen. Die Signatur verhindert Re-Import geloeschter
// Eintraege; aendert sich links.json (Addon-Update), werden neue
// Eintraege automatisch uebernommen.
// ------------------------------------------------------------------

const LINKS_FILE_SIGNATURE_KEY = "importedLinksFileSignature";

async function loadBundledLinks() {
  try {
    const response = await fetch(browser.runtime.getURL("links.json"));
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      console.error("links.json enthaelt keine Liste - uebersprungen.");
      return [];
    }
    return data.filter(
      (entry) =>
        entry &&
        typeof entry.pattern === "string" &&
        typeof entry.target === "string"
    );
  } catch (error) {
    console.error("links.json konnte nicht gelesen werden:", error);
    return [];
  }
}

async function importBundledLinks() {
  const bundled = await loadBundledLinks();
  if (bundled.length === 0) {
    return;
  }

  const signature = JSON.stringify(bundled);
  const { [LINKS_FILE_SIGNATURE_KEY]: importedSignature } =
    await browser.storage.local.get(LINKS_FILE_SIGNATURE_KEY);
  if (importedSignature === signature) {
    return; // bereits importiert, nichts geaendert
  }

  const { rules = [] } = await browser.storage.local.get("rules");
  const known = new Set(rules.map((r) => r.pattern + "\u0000" + r.target));

  let added = 0;
  for (const entry of bundled) {
    const key = entry.pattern + "\u0000" + entry.target;
    if (!known.has(key)) {
      rules.push({
        pattern: entry.pattern,
        target: entry.target,
        enabled: entry.enabled !== false
      });
      known.add(key);
      added += 1;
    }
  }

  if (added > 0) {
    await browser.storage.local.set({ rules });
    console.info(`links.json: ${added} permanente Regel(n) uebernommen.`);
  }
  await browser.storage.local.set({ [LINKS_FILE_SIGNATURE_KEY]: signature });
}

async function initializeRules() {
  await importBundledLinks();
  await syncDynamicRules();
}

browser.runtime.onInstalled.addListener(initializeRules);
browser.runtime.onStartup.addListener(initializeRules);
browser.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.rules) {
    syncDynamicRules();
  }
});
