
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const REMINDER_CHANNEL_ID = 'bookmark-reminders';

export type ReminderBookmark = {
    id: string;
    title: string | null;
    alias: string | null;
    remindAt: number | null;
};

export type ReminderResult =
    | { success: true; notificationId?: string }
    | {
        success: false;
        reason: 'PERMISSION_DENIED' | 'INVALID_DATE';
    };

export async function configureReminderChannel(): Promise<void> {
    if (Platform.OS !== 'android') return;

    await Notifications.setNotificationChannelAsync(
        REMINDER_CHANNEL_ID,
        {
            name: 'Nhắc nhở Bookmark',
            description: 'Thông báo nhắc xem lại nội dung đã lưu',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#4F46E5',
            sound: 'default',
        }
    );
}

export async function requestReminderPermission(): Promise<boolean> {
    await configureReminderChannel();

    const currentPermission =
        await Notifications.getPermissionsAsync();

    if (currentPermission.granted) {
        return true;
    }

    if (!currentPermission.canAskAgain) {
        return false;
    }

    const requestedPermission =
        await Notifications.requestPermissionsAsync();

    return requestedPermission.granted;
}

export async function cancelBookmarkReminder(
    bookmarkId: string
): Promise<void> {
    const scheduledNotifications =
        await Notifications.getAllScheduledNotificationsAsync();

    const matchingNotifications = scheduledNotifications.filter(
        (notification) =>
            notification.content.data?.bookmarkId === bookmarkId
    );

    await Promise.all(
        matchingNotifications.map((notification) =>
            Notifications.cancelScheduledNotificationAsync(
                notification.identifier
            )
        )
    );
}

export async function scheduleBookmarkReminder(
    bookmark: ReminderBookmark
): Promise<ReminderResult> {
    await cancelBookmarkReminder(bookmark.id);

    if (bookmark.remindAt === null) {
        return { success: true };
    }

    if (
        !Number.isFinite(bookmark.remindAt) ||
        bookmark.remindAt <= Date.now()
    ) {
        return {
            success: false,
            reason: 'INVALID_DATE',
        };
    }

    const hasPermission = await requestReminderPermission();

    if (!hasPermission) {
        return {
            success: false,
            reason: 'PERMISSION_DENIED',
        };
    }

    const notificationTitle =
        bookmark.alias?.trim() ||
        bookmark.title?.trim() ||
        'Bookmark của bạn';

    const notificationId =
        await Notifications.scheduleNotificationAsync({
            content: {
                title: 'Đến giờ xem lại!',
                body: notificationTitle,
                sound: 'default',
                data: {
                    bookmarkId: bookmark.id,
                    type: 'BOOKMARK_REMINDER',
                },
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: new Date(bookmark.remindAt),
                ...(Platform.OS === 'android'
                    ? { channelId: REMINDER_CHANNEL_ID }
                    : {}),
            },
        });

    return {
        success: true,
        notificationId,
    };
}
