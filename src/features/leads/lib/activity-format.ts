import { leadStatusLabel } from "@/features/leads/lib/constants";

type StatusChangeMeta = { from?: string; to?: string };

export function describeActivity(action: string, metadata: unknown): string {
  switch (action) {
    case "lead.created":
      return "Lead created from contact form";
    case "lead.status_changed": {
      const m = (metadata ?? {}) as StatusChangeMeta;
      return m.from && m.to
        ? `Status changed from ${leadStatusLabel(m.from)} to ${leadStatusLabel(m.to)}`
        : "Status changed";
    }
    case "lead.assigned":
      return "Assignment updated";
    case "lead.note_added":
      return "Internal note added";
    case "lead.archived":
      return "Lead archived";
    case "lead.restored":
      return "Lead restored";
    case "lead.deleted":
      return "Lead deleted";
    default:
      return action;
  }
}
