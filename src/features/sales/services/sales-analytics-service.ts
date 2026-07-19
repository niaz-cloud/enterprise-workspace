import { salesAnalyticsRepository } from "@/features/sales/repository/sales-analytics-repository";

export const salesAnalyticsService = {
  dashboard() {
    return salesAnalyticsRepository.dashboard();
  },
  analytics() {
    return salesAnalyticsRepository.analytics();
  },
};

export type SalesDashboardData = Awaited<ReturnType<typeof salesAnalyticsRepository.dashboard>>;
export type SalesAnalyticsData = Awaited<ReturnType<typeof salesAnalyticsRepository.analytics>>;
