"use client";
import type { ReactNode } from "react";
import { ScrollRuntime } from "@/components/widget-kit/scroll-runtime";

/** The kit runtime for this page: a browser without WebGL never enters fly mode. */
export function ItSupportRuntime({ children }: { children: ReactNode }) {
  return <ScrollRuntime requireWebgl>{children}</ScrollRuntime>;
}
