"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";
import { Code2 } from "lucide-react";
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiTailwindcss,
  SiNodedotjs,
  SiPython,
  SiGo,
  SiGraphql,
  SiDocker,
  SiKubernetes,
  SiTerraform,
  SiPostgresql,
  SiMongodb,
  SiRedis,
  SiMysql,
  SiJavascript,
  SiRust,
  SiVuedotjs,
  SiAngular,
  SiDjango,
} from "react-icons/si";
import { FaAws } from "react-icons/fa6";

import { str, list, type Content } from "@/features/cms/lib/content";

type IconType = ComponentType<{ className?: string }>;

const TECH_ICONS: Record<string, IconType> = {
  react: SiReact,
  "next.js": SiNextdotjs,
  nextjs: SiNextdotjs,
  typescript: SiTypescript,
  javascript: SiJavascript,
  "tailwind css": SiTailwindcss,
  tailwind: SiTailwindcss,
  "node.js": SiNodedotjs,
  nodejs: SiNodedotjs,
  python: SiPython,
  go: SiGo,
  golang: SiGo,
  graphql: SiGraphql,
  aws: FaAws,
  docker: SiDocker,
  kubernetes: SiKubernetes,
  terraform: SiTerraform,
  postgresql: SiPostgresql,
  postgres: SiPostgresql,
  mongodb: SiMongodb,
  redis: SiRedis,
  mysql: SiMysql,
  rust: SiRust,
  "vue.js": SiVuedotjs,
  vue: SiVuedotjs,
  angular: SiAngular,
  django: SiDjango,
};

function iconFor(name: string): IconType {
  return TECH_ICONS[name.trim().toLowerCase()] ?? Code2;
}

export function TechGridRenderer({ content }: { content: Content }) {
  const eyebrow = str(content, "eyebrow");
  const title = str(content, "title");
  const description = str(content, "description");
  const technologies = list(content, "technologies");
  if (technologies.length === 0) return null;

  return (
    <section className="bg-background py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          {eyebrow && (
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              {eyebrow}
            </span>
          )}
          {title && (
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-4 text-balance text-muted-foreground">{description}</p>
          )}
        </div>

        <div className="mt-14 grid grid-cols-4 gap-4 sm:grid-cols-6 lg:grid-cols-8">
          {technologies.map((name, i) => {
            const Icon = iconFor(name);
            return (
              <motion.div
                key={`${name}-${i}`}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: (i % 8) * 0.05 }}
                className="group flex flex-col items-center gap-2.5 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/30 hover:bg-primary/5"
              >
                <Icon className="size-7 text-foreground/70 transition-colors group-hover:text-primary" />
                <span className="text-center text-[0.7rem] font-medium text-muted-foreground">
                  {name}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
