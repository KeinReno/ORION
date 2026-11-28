import type { CSSProperties, ReactNode } from "react";

type SemanticStyle = CSSProperties & { "--orion-color-surface"?: string };

export function TokenSurface({ children }: { children: ReactNode }) {
  return <section className="border border-border bg-background text-foreground" data-poc="tokens">{children}</section>;
}

export const aliasExample: SemanticStyle = { "--orion-color-surface": "var(--kaiden-bg-surface)" };
