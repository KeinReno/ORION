import { Button, Input } from "@orion/ui";

export function ControlsPoc() {
  return <form className="grid gap-3" data-poc="controls">
    <label className="grid gap-1 text-sm">Workspace name<Input name="workspace" autoComplete="organization" /></label>
    <Button type="submit" variant="outline">Save</Button>
  </form>;
}
