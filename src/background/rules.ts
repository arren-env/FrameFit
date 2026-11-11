import { CLIENT_HINT_HEADERS, formatBrandList, hintProfile } from '../devices/clientHints';
import type { Device } from '../devices/types';

export const RULES_PER_TAB = 4;
export type RuleIds = [number, number, number, number];

const MAX_RULE_ID = 2147483647;

type Rule = chrome.declarativeNetRequest.Rule;

// String literals cast to the chrome enums so this module loads without a `chrome` global.
const MODIFY_HEADERS = 'modifyHeaders' as unknown as chrome.declarativeNetRequest.RuleActionType;
const REMOVE = 'remove' as unknown as chrome.declarativeNetRequest.HeaderOperation;
const SET = 'set' as unknown as chrome.declarativeNetRequest.HeaderOperation;
const types = (...t: string[]) => t as unknown as chrome.declarativeNetRequest.ResourceType[];

const MAIN_TYPES = types('main_frame');
const SUBFRAME_TYPES = types('sub_frame');
// Replaces the top page's own CSP while device view is on: the original page's scripts do not run,
// while extension-injected scripts (the overlay) are not subject to page CSP.
export const TOP_PAGE_CSP = "script-src 'none'; object-src 'none'";

const SUB_TYPES = types(
  'sub_frame', 'stylesheet', 'script', 'image', 'font',
  'xmlhttprequest', 'media', 'websocket', 'ping', 'other',
);

export function idsFromBase(base: number): RuleIds {
  return [base, base + 1, base + 2, base + 3];
}

export function buildRules(
  tabId: number,
  ids: RuleIds,
  device: Pick<Device, 'userAgent' | 'platform' | 'category'>,
): Rule[] {
  if (!Number.isInteger(tabId) || tabId < 0) throw new Error(`Invalid tabId: ${tabId}`);
  if (!Array.isArray(ids) || ids.length !== RULES_PER_TAB) throw new Error(`Expected ${RULES_PER_TAB} rule ids`);
  for (const id of ids) {
    if (!Number.isInteger(id) || id < 1 || id > MAX_RULE_ID) throw new Error(`Invalid rule id: ${id}`);
  }
  const hints = hintProfile(device.platform, device.category);
  const requestHints: chrome.declarativeNetRequest.RuleAction['requestHeaders'] = hints
    ? [
        { header: 'sec-ch-ua', operation: SET, value: formatBrandList(hints.brands) },
        { header: 'sec-ch-ua-mobile', operation: SET, value: hints.mobile ? '?1' : '?0' },
        { header: 'sec-ch-ua-platform', operation: SET, value: `"${hints.platform}"` },
        { header: 'sec-ch-ua-full-version-list', operation: SET, value: formatBrandList(hints.fullVersionList) },
        { header: 'sec-ch-ua-platform-version', operation: SET, value: `"${hints.platformVersion}"` },
        { header: 'sec-ch-ua-model', operation: SET, value: `"${hints.model}"` },
      ]
    : CLIENT_HINT_HEADERS.map((header) => ({ header, operation: REMOVE }));
  return [
    {
      id: ids[0],
      priority: 1,
      action: {
        type: MODIFY_HEADERS,
        responseHeaders: [
          { header: 'x-frame-options', operation: REMOVE },
          { header: 'content-security-policy', operation: SET, value: TOP_PAGE_CSP },
        ],
      },
      condition: { tabIds: [tabId], resourceTypes: MAIN_TYPES },
    },
    {
      id: ids[1],
      priority: 1,
      action: {
        type: MODIFY_HEADERS,
        responseHeaders: [
          { header: 'x-frame-options', operation: REMOVE },
          { header: 'content-security-policy', operation: REMOVE },
        ],
      },
      condition: { tabIds: [tabId], resourceTypes: SUBFRAME_TYPES },
    },
    {
      id: ids[2],
      priority: 1,
      action: {
        type: MODIFY_HEADERS,
        requestHeaders: [{ header: 'user-agent', operation: SET, value: device.userAgent }],
      },
      condition: { tabIds: [tabId], resourceTypes: SUB_TYPES },
    },
    {
      id: ids[3],
      priority: 1,
      action: {
        type: MODIFY_HEADERS,
        requestHeaders: requestHints,
      },
      condition: { tabIds: [tabId], resourceTypes: SUB_TYPES },
    },
  ];
}
