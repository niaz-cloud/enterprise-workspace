import { db } from "@/lib/db";
import { clientService } from "@/features/projects/services/client-service";
import { projectService } from "@/features/projects/services/project-service";
import { taskService } from "@/features/projects/services/task-service";
import { logSalesActivity, SALES_ENTITY } from "@/features/sales/lib/activity";
import { salesNotifications } from "@/features/sales/lib/notifications";
import { ONBOARDING_CHECKLIST } from "@/features/sales/lib/constants";

/**
 * Client onboarding automation (Part 7 / Part 12). Reuses the existing Project
 * Management services — creates a Client, a delivery Project (with the deal
 * owner as PM), and an onboarding checklist of tasks, then notifies the team.
 */
export const onboardingService = {
  async onboardFromProposal(
    input: {
      proposalTitle: string;
      clientName: string;
      contactPerson?: string | null;
      clientEmail?: string | null;
      value?: number | null;
      currency?: string;
      managerId?: string | null;
    },
    userId: string
  ) {
    const client = await clientService.create(
      {
        companyName: input.clientName,
        industry: null,
        contactPerson: input.contactPerson ?? null,
        email: input.clientEmail ?? null,
        phone: null,
        website: null,
        country: null,
        address: null,
        logoUrl: null,
        notes: `Onboarded from proposal “${input.proposalTitle}”.`,
        status: "ACTIVE",
      },
      userId
    );

    const project = await projectService.create(
      {
        clientId: client.id,
        name: input.proposalTitle,
        description: "Delivery project created automatically from an accepted proposal.",
        status: "PLANNING",
        priority: "HIGH",
        budget: input.value ?? null,
        currency: input.currency ?? "USD",
        startDate: null,
        endDate: null,
        estimatedCompletion: null,
        progress: 0,
        managerId: input.managerId ?? null,
      },
      userId
    );

    // Onboarding checklist → tasks (reuses the task service).
    for (const title of ONBOARDING_CHECKLIST) {
      await taskService.create(
        project.id,
        {
          title,
          description: null,
          status: "TODO",
          priority: "MEDIUM",
          storyPoints: null,
          startDate: null,
          dueDate: null,
          estimatedHours: null,
          actualHours: null,
          assigneeId: null,
          sprintId: null,
          labels: ["onboarding"],
        },
        userId
      );
    }

    await logSalesActivity(db, {
      entity: SALES_ENTITY.OPPORTUNITY,
      entityId: project.id,
      action: "onboarding.completed",
      userId,
      metadata: { clientId: client.id, projectId: project.id },
    });
    void salesNotifications.onboardingReady({ managerId: input.managerId ?? null, clientName: input.clientName, projectId: project.id, actorId: userId });

    return { clientId: client.id, projectId: project.id };
  },
};
