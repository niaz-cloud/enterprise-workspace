import { withApiHandler, apiSuccess } from "@/lib/api-response";
import { ApiError } from "@/lib/api-error";
import { getCurrentUser } from "@/lib/auth-guard";
import { notificationService } from "@/features/notifications/services/notification-service";

/** Feeds the notification bell: unread count + a few recent items. */
export const GET = withApiHandler(async () => {
  const user = await getCurrentUser();
  if (!user) throw ApiError.unauthorized();

  const [unreadCount, items] = await Promise.all([
    notificationService.unreadCount(user.id),
    notificationService.recentForUser(user.id, 8),
  ]);

  return apiSuccess({ unreadCount, items });
});
