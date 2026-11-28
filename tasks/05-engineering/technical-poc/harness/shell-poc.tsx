import type { ReactNode } from "react";

/** App owns navigation and persistence; this sample only composes visible regions. */
export function ShellFrame({ navigation, toolbar, workbench, context }: {
  navigation: ReactNode; toolbar: ReactNode; workbench: ReactNode; context?: ReactNode;
}) {
  return <div className="grid h-dvh min-h-0 grid-cols-[auto_minmax(0,1fr)_auto]" data-poc="shell">
    {navigation}<main className="grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)]">{toolbar}{workbench}</main>{context}
  </div>;
}
