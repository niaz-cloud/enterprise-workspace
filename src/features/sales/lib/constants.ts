import type {
  SalesStage,
  SalesPriority,
  ProposalStatus,
  ContractStatus,
  SalesActivityType,
} from "@/generated/prisma/client";

/** Pipeline columns in workflow order. */
export const PIPELINE_STAGES: { stage: SalesStage; label: string }[] = [
  { stage: "NEW_LEAD", label: "New Lead" },
  { stage: "CONTACTED", label: "Contacted" },
  { stage: "DISCOVERY", label: "Discovery" },
  { stage: "QUALIFIED", label: "Qualified" },
  { stage: "PROPOSAL_SENT", label: "Proposal Sent" },
  { stage: "NEGOTIATION", label: "Negotiation" },
  { stage: "WON", label: "Won" },
  { stage: "LOST", label: "Lost" },
];

export const STAGE_LABEL: Record<SalesStage, string> = {
  NEW_LEAD: "New Lead",
  CONTACTED: "Contacted",
  DISCOVERY: "Discovery",
  QUALIFIED: "Qualified",
  PROPOSAL_SENT: "Proposal Sent",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
};

/** Default probability (%) applied when a deal enters a stage. */
export const STAGE_PROBABILITY: Record<SalesStage, number> = {
  NEW_LEAD: 10,
  CONTACTED: 20,
  DISCOVERY: 35,
  QUALIFIED: 50,
  PROPOSAL_SENT: 65,
  NEGOTIATION: 80,
  WON: 100,
  LOST: 0,
};

export const STAGE_ACCENT: Record<SalesStage, string> = {
  NEW_LEAD: "bg-slate-400",
  CONTACTED: "bg-blue-400",
  DISCOVERY: "bg-sky-500",
  QUALIFIED: "bg-indigo-500",
  PROPOSAL_SENT: "bg-violet-500",
  NEGOTIATION: "bg-amber-500",
  WON: "bg-emerald-500",
  LOST: "bg-red-500",
};

export const PRIORITY_LABEL: Record<SalesPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

export const PRIORITY_BADGE: Record<SalesPriority, string> = {
  LOW: "bg-muted text-muted-foreground",
  MEDIUM: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  HIGH: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  CRITICAL: "bg-red-500/10 text-red-600 dark:text-red-400",
};

export const PROPOSAL_STATUS_LABEL: Record<ProposalStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
};

export const PROPOSAL_STATUS_BADGE: Record<ProposalStatus, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  SENT: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  ACCEPTED: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  REJECTED: "bg-red-500/10 text-red-600 dark:text-red-400",
};

export const CONTRACT_STATUS_LABEL: Record<ContractStatus, string> = {
  DRAFT: "Draft",
  ACTIVE: "Active",
  EXPIRED: "Expired",
  RENEWED: "Renewed",
  TERMINATED: "Terminated",
};

export const CONTRACT_STATUS_BADGE: Record<ContractStatus, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  ACTIVE: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  EXPIRED: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  RENEWED: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  TERMINATED: "bg-red-500/10 text-red-600 dark:text-red-400",
};

export const ACTIVITY_TYPE_LABEL: Record<SalesActivityType, string> = {
  CALL: "Phone Call",
  MEETING: "Meeting",
  EMAIL: "Email",
  FOLLOW_UP: "Follow Up",
  DEMO: "Product Demo",
  DISCOVERY: "Discovery Session",
};

/** Default onboarding checklist created as tasks when a deal is won. */
export const ONBOARDING_CHECKLIST = [
  "Kickoff meeting scheduled",
  "Requirements gathered & confirmed",
  "Access & credentials provisioned",
  "Project plan shared with client",
  "Communication channels set up",
];
