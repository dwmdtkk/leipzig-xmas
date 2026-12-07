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

browser.runtime.onInstalled.addListener(syncDynamicRules);
browser.runtime.onStartup.addListener(syncDynamicRules);
browser.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.rules) {
    syncDynamicRules();
  }
});
