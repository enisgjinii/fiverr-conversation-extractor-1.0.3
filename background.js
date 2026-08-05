/**
 * Minimal service worker — no Fiverr tab monitoring, no content-script injection,
 * no scrape message relay.
 */
chrome.runtime.onInstalled.addListener(() => {
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {})
  }
})

chrome.action.onClicked.addListener((tab) => {
  if (chrome.sidePanel?.open && tab.id != null) {
    chrome.sidePanel.open({ tabId: tab.id }).catch(() => {})
  }
})
