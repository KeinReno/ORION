"use client";
import { motion } from "framer-motion";
import { useMotionLevel } from "@orion/ui";
import { useLayoutEffect, useRef, type ReactNode } from "react";

export function InspectorMotionPoc({ open, children }: { open: boolean; children: ReactNode }) {
  const reduced = useMotionLevel() === "off";
  const panelRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => { if (panelRef.current) panelRef.current.inert = !open; }, [open]);
  return <motion.aside ref={panelRef} aria-hidden={!open} data-reduced-motion={reduced ? "true" : "false"} initial={false}
    animate={open ? { opacity: 1, x: 0 } : { opacity: 0, x: reduced ? 0 : 8 }}
    transition={{ duration: reduced ? 0 : 0.14, ease: [0.2, 0.8, 0.2, 1] }}
    style={{ pointerEvents: open ? "auto" : "none" }} data-poc="motion">{children}</motion.aside>;
}






