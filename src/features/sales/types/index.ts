import type {
  Opportunity,
  Proposal,
  ProposalLineItem,
  Contract,
  SalesActivity,
  Meeting,
  OpportunityStageHistory,
  SalesStage,
  SalesPriority,
  ProposalStatus,
  ContractStatus,
  SalesActivityType,
  LineItemType,
} from "@/generated/prisma/client";

export type {
  Opportunity,
  Proposal,
  ProposalLineItem,
  Contract,
  SalesActivity,
  Meeting,
  SalesStage,
  SalesPriority,
  ProposalStatus,
  ContractStatus,
  SalesActivityType,
  LineItemType,
};

export type OpportunityCard = {
  id: string;
  title: string;
  companyName: string;
  value: number;
  currency: string;
  probability: number;
  priority: SalesPriority;
  stage: SalesStage;
  expectedCloseDate: Date | null;
  ownerName: string | null;
  boardOrder: number;
};

export type OpportunityListItem = OpportunityCard & { industry: string | null; source: string | null };

export type ActivityView = SalesActivity & { ownerName: string | null };

export type OpportunityDetail = Opportunity & {
  ownerName: string | null;
  stageHistory: OpportunityStageHistory[];
  activities: ActivityView[];
  meetings: Meeting[];
  proposals: { id: string; number: string; title: string; status: ProposalStatus; total: number; currency: string }[];
};

export type ProposalListItem = {
  id: string;
  number: string;
  title: string;
  clientName: string;
  status: ProposalStatus;
  version: number;
  total: number;
  currency: string;
  createdAt: Date;
};

export type ProposalDetail = Proposal & { lineItems: ProposalLineItem[] };

export type ContractListItem = Contract;
