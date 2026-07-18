import {
  ShieldCheck,
  Handshake,
  Gauge,
  MessagesSquare,
  GraduationCap,
  Scale,
  Clock,
  Users,
  Lock,
  Layers,
} from "lucide-react";

export const coreValues = [
  {
    icon: Gauge,
    title: "Precision over shortcuts",
    description:
      "We estimate conservatively, document decisions, and would rather flag a risk early than surprise a client at delivery.",
  },
  {
    icon: MessagesSquare,
    title: "Radical transparency",
    description:
      "Sprint boards, velocity, and blockers are visible to the client at all times — no status theater, no black boxes.",
  },
  {
    icon: Handshake,
    title: "Long-term partnership",
    description:
      "We optimize for a five-year relationship, not a three-month contract — teams stay intact so context is never lost.",
  },
  {
    icon: Lock,
    title: "Security by default",
    description:
      "Least-privilege access, encrypted secrets, and code review gates are standard practice, not a paid add-on.",
  },
  {
    icon: GraduationCap,
    title: "Continuous learning",
    description:
      "Engineers get dedicated time for training and internal tech talks, so the team you hire keeps getting better.",
  },
  {
    icon: Scale,
    title: "Right-sized engineering",
    description:
      "We build for the scale you actually need today, with a clear path to the scale you'll need next year.",
  },
] as const;

export const whyClientsChooseUs = [
  {
    icon: Users,
    title: "Senior-first staffing",
    description:
      "Every engagement is led by senior engineers — juniors are mentored on your project, never learning on your budget.",
  },
  {
    icon: Clock,
    title: "European time-zone overlap",
    description:
      "Our working hours are structured to overlap 4+ hours with CET, so stand-ups and reviews happen live, not async only.",
  },
  {
    icon: ShieldCheck,
    title: "Security-first delivery",
    description:
      "Threat modeling, dependency scanning, and access audits are built into our default delivery checklist.",
  },
  {
    icon: Layers,
    title: "Scalable team structure",
    description:
      "Start with two engineers, scale to twenty — our staffing model and delivery process are built to grow with you.",
  },
] as const;

export const globalPresence = {
  hub: {
    city: "Dhaka, Bangladesh",
    description:
      "Our engineering hub — where the team designing, building, and supporting your product actually sits.",
  },
  regionsServed: [
    "Germany",
    "Norway",
    "United Kingdom",
    "United States",
    "Netherlands",
    "Sweden",
  ],
};
