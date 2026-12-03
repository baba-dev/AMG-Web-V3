"use client";
import type { ReactNode } from "react";
import { ScrollRuntime } from "@/components/widget-kit/scroll-runtime";

/** The kit runtime for pillar-stage pages: a browser without WebGL never enters fly mode. */
export function StageRuntime({ children }: { children: ReactNode }) {
  return <ScrollRuntime requireWebgl>{children}</ScrollRuntime>;
}
