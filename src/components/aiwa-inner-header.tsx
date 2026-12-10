"use client";
import { useState } from "react";
import { AiwaHeader } from "@/components/aiwa-header";
import "./aiwa-inner-header.css";

/** Inner layout delegates its navigation to the canonical shared shell. */
export function AiwaInnerHeader() {
  const [expanded, setExpanded] = useState(false);
  return <AiwaHeader variant="inner" mobileOpen={expanded} onMobileOpenChange={setExpanded}/>;
}
