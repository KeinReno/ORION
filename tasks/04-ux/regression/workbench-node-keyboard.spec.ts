import { expect, test, type Page, type APIRequestContext } from "@playwright/test";
import { apiUrl, register, signIn } from "../../../e2e/support";

async function openWorkflowWithOneNode(page: Page, request: APIRequestContext) {
  const account = await register(request, "ux-workbench-keyboard");
  const headers = { Authorization: `Bearer ${account.accessToken}` };
  await signIn(page, account);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`/panel/orion-dev?workspaceId=${account.workspaceId}`);
  await page.getByRole("button", { name: "Процессы команды", exact: true }).click();
  await page.getByRole("button", { name: "Новый процесс", exact: true }).last().click();
  await page.getByPlaceholder("Например, Проверка релиза 0.24").fill("Keyboard regression");
  await page.getByRole("button", { name: "Создать процесс", exact: true }).click();
  await page.getByRole("button", { name: "Инструменты процесса" }).click();
  await page.getByLabel("Добавить узел").getByRole("button", { name: "Задача", exact: true }).click();
  const inspector = page.getByLabel("Свойства узла", { exact: true });
  await expect(inspector).toBeVisible();
  await inspector.getByRole("button", { name: "Закрыть свойства узла", exact: true }).click();
  await expect(inspector).toBeHidden();
  return { account, headers, inspector, node: page.locator(".react-flow__node").first() };
}

async function tabToNode(page: Page, node: import("@playwright/test").Locator) {
  let reached = false;
  for (let index = 0; index < 48; index += 1) {
    await page.keyboard.press("Tab");
    if (await node.evaluate(element => element === document.activeElement)) {
      reached = true;
      break;
    }
  }
  expect(reached, "Tab order should reach the workflow node").toBe(true);
}

for (const key of ["Enter", "Space"] as const) {
  test(`Workbench node is selectable with ${key} and opens its inspector`, async ({ page, request }) => {
    const { inspector, node } = await openWorkflowWithOneNode(page, request);
    await tabToNode(page, node);
    await expect(node).toBeFocused();
    await page.keyboard.press(key);

    await expect(inspector).toBeVisible({ timeout: 2500 });
    await expect(node).toHaveClass(/selected/);
    await expect(inspector.getByRole("textbox", { name: "Заголовок", exact: true })).toBeVisible();
  });
}

test("Workbench pointer selection still opens the inspector", async ({ page, request }) => {
  const { account, headers, node } = await openWorkflowWithOneNode(page, request);
  await node.click();
  await expect(page.getByLabel("Свойства узла", { exact: true })).toBeVisible();

  const base = `${apiUrl()}/workspaces/${account.workspaceId}/development/workflows`;
  const workflows = await (await request.get(base, { headers })).json();
  expect(workflows).toHaveLength(1);
});

test("Workbench arrow key still moves a focused node after pointer selection", async ({ page, request }) => {
  const { node } = await openWorkflowWithOneNode(page, request);
  await node.click();
  await node.focus();
  const before = await node.evaluate(element => element.getAttribute("style"));
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => node.getAttribute("style")).not.toBe(before);
});

