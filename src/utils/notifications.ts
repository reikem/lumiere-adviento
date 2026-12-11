/**
 * Web Push & Daily Wellness Reminder Utilities.
 */

export type BrowserPermissionState = NotificationPermission | 'unsupported';

export function getNotificationPermission(): BrowserPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  const result = await Notification.requestPermission();
  return result;
}

export function triggerPushNotification(title: string, body: string): boolean {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return false;
  }

  try {
    new Notification(title, {
      body,
      tag: 'lumiere-adviento-daily',
    });
    return true;
  } catch {
    return false;
  }
}
