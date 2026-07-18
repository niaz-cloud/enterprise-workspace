import { pmAnalyticsRepository } from "@/features/projects/repository/pm-analytics-repository";

export const pmAnalyticsService = {
  dashboard() {
    return pmAnalyticsRepository.dashboard();
  },
  projectAnalytics(projectId: string) {
    return pmAnalyticsRepository.projectAnalytics(projectId);
  },
};
