import "@orion/ui/src/theme.css";
import "@xyflow/react/dist/style.css";
import "./poc.css";
import type { ReactNode } from "react";
export default function RootLayout({children}:{children:ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
