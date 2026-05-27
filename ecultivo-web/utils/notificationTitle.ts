"use client";

export const NOTIFICATION_COUNT_EVENT = "ecultivo:notification-count";
const NOTIFICATION_COUNT_STORAGE_KEY = "ecultivo:unread-notifications";

export function publishNotificationCount(count: number) {
  if (typeof window === "undefined") return;

  const safeCount = Math.max(0, Math.floor(count));
  window.localStorage.setItem(NOTIFICATION_COUNT_STORAGE_KEY, String(safeCount));
  window.dispatchEvent(
    new CustomEvent(NOTIFICATION_COUNT_EVENT, {
      detail: { count: safeCount },
    })
  );
}

export function readStoredNotificationCount() {
  if (typeof window === "undefined") return 0;

  const storedCount = Number.parseInt(
    window.localStorage.getItem(NOTIFICATION_COUNT_STORAGE_KEY) ?? "0",
    10
  );

  return Number.isFinite(storedCount) && storedCount > 0 ? storedCount : 0;
}
