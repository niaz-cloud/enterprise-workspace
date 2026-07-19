import { cn } from "@/lib/utils";
import {
  STAGE_LABEL,
  STAGE_ACCENT,
  PRIORITY_LABEL,
  PRIORITY_BADGE,
  PROPOSAL_STATUS_LABEL,
  PROPOSAL_STATUS_BADGE,
  CONTRACT_STATUS_LABEL,
  CONTRACT_STATUS_BADGE,
} from "@/features/sales/lib/constants";
import type { SalesStage, SalesPriority, ProposalStatus, ContractStatus } from "@/features/sales/types";

const pill = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium";

export function StageBadge({ stage }: { stage: SalesStage }) {
  return (
    <span className={cn(pill, "bg-muted text-foreground")}>
      <span className={cn("size-1.5 rounded-full", STAGE_ACCENT[stage])} />
      {STAGE_LABEL[stage]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: SalesPriority }) {
  return <span className={cn(pill, PRIORITY_BADGE[priority])}>{PRIORITY_LABEL[priority]}</span>;
}

export function ProposalStatusBadge({ status }: { status: ProposalStatus }) {
  return <span className={cn(pill, PROPOSAL_STATUS_BADGE[status])}>{PROPOSAL_STATUS_LABEL[status]}</span>;
}

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
  return <span className={cn(pill, CONTRACT_STATUS_BADGE[status])}>{CONTRACT_STATUS_LABEL[status]}</span>;
}
