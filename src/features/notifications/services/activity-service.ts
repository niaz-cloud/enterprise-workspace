import { activityRepository } from "@/features/notifications/repository/activity-repository";
import type { ActivityFilterInput } from "@/features/notifications/validation/schemas";

export const activityService = {
  list(filter: ActivityFilterInput) {
    return activityRepository.list(filter);
  },
  recent(take?: number) {
    return activityRepository.recent(take);
  },
  listActors() {
    return activityRepository.listActors();
  },
};
