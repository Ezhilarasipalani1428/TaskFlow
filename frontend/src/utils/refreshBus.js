/** A tiny event bus so the top bar refresh button can refresh the current page. */
const EVENT = 'taskflow:refresh';

export function bumpRefresh() {
  window.dispatchEvent(new Event(EVENT));
}

export function onRefreshRequested(handler) {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
