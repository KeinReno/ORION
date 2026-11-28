import { expect, test } from "@playwright/test";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { request as apiRequest } from "@playwright/test";
import { apiUrl, register } from "./support";

test("repository map layout uses atomic revision compare-and-swap across clients", async ({ request }) => {
  test.setTimeout(120_000);
  const account = await register(request, "layout-race-diagnostic");
  const headers = { Authorization: `Bearer ${account.accessToken}` };
  const base = `${apiUrl()}/workspaces/${account.workspaceId}/development`;
  const scratch = join(process.cwd(), "tmp");
  await mkdir(scratch, { recursive: true });
  const directory = await mkdtemp(join(scratch, "task01-layout-race-"));
  const firstSaveDirectory = await mkdtemp(join(scratch, "task01-layout-first-save-"));
  const clientA = await apiRequest.newContext();
  const clientB = await apiRequest.newContext();
  try {
    const repoResponse = await request.post(`${base}/git/repositories/init`, {
      headers, data: { name: "Synthetic layout concurrency", path: directory }
    });
    if (repoResponse.status() !== 201) throw new Error(`repository init status ${repoResponse.status()}`);
    const { id: repositoryId } = await repoResponse.json();
    const url = `${base}/architect/${repositoryId}/layout`;
    const initialResponse = await clientA.get(url, { headers });
    const initial = await initialResponse.json();
    if (initialResponse.status() !== 200) throw new Error(`layout read status ${initialResponse.status()}`);
    const seedResponse = await clientA.put(url, {
      headers,
      data: { nodes: [{ id: "seed", x: 0, y: 0 }], expectedRevision: initial.revision }
    });
    if (seedResponse.status() !== 200) throw new Error(`layout seed status ${seedResponse.status()}`);
    const expectedRevision = (await seedResponse.json()).revision;
    const nodesA = Array.from({ length: 6000 }, (_, index) => ({ id: `a-${index}`, x: index + 0.25, y: index + 0.5 }));
    const nodesB = Array.from({ length: 6000 }, (_, index) => ({ id: `b-${index}`, x: -index - 0.25, y: -index - 0.5 }));
    const [responseA, responseB] = await Promise.all([
      clientA.put(url, { headers, data: { nodes: nodesA, viewport: { x: 101, y: 101, zoom: 1 }, expectedRevision } }),
      clientB.put(url, { headers, data: { nodes: nodesB, viewport: { x: 202, y: 202, zoom: 1 }, expectedRevision } })
    ]);
    const bodyA = responseA.status() === 200 ? await responseA.json() : null;
    const bodyB = responseB.status() === 200 ? await responseB.json() : null;
    const finalResponse = await clientA.get(url, { headers });
    const final = await finalResponse.json();
    const result = {
      initialRevision: expectedRevision,
      responseA: responseA.status(),
      responseB: responseB.status(),
      responseRevisionA: bodyA?.revision ?? null,
      responseRevisionB: bodyB?.revision ?? null,
      finalRevision: final.revision,
      finalNodePrefix: final.nodes?.[0]?.id?.split("-")[0] ?? null,
      bothAcceptedSameRevision: bodyA !== null && bodyB !== null && bodyA.revision === bodyB.revision,
      oneWriterLost: bodyA !== null && bodyB !== null && bodyA.revision === bodyB.revision &&
        ((final.nodes?.[0]?.id?.startsWith("a-") && bodyB.nodes?.[0]?.id?.startsWith("b-")) ||
         (final.nodes?.[0]?.id?.startsWith("b-") && bodyA.nodes?.[0]?.id?.startsWith("a-")))
    };
    console.log(`LAYOUT_RACE_EVIDENCE=${JSON.stringify(result)}`);
    expect([responseA.status(), responseB.status()].sort()).toEqual([200, 409]);
    expect(final.revision).toBe(expectedRevision + 1);
    const winner = bodyA ?? bodyB;
    expect(winner).not.toBeNull();
    expect(final.nodes).toEqual(winner.nodes);
    expect(result.oneWriterLost).toBe(false);

    const firstSaveRepo = await request.post(`${base}/git/repositories/init`, {
      headers, data: { name: "Synthetic initial layout concurrency", path: firstSaveDirectory }
    });
    if (firstSaveRepo.status() !== 201) throw new Error(`initial-save repository init status ${firstSaveRepo.status()}`);
    const { id: firstSaveRepositoryId } = await firstSaveRepo.json();
    const firstSaveUrl = `${base}/architect/${firstSaveRepositoryId}/layout`;
    const firstSaveInputA = { nodes: [{ id: "first-a", x: 11, y: 11 }], expectedRevision: 0 };
    const firstSaveInputB = { nodes: [{ id: "first-b", x: 22, y: 22 }], expectedRevision: 0 };
    const [firstResponseA, firstResponseB] = await Promise.all([
      clientA.put(firstSaveUrl, { headers, data: firstSaveInputA }),
      clientB.put(firstSaveUrl, { headers, data: firstSaveInputB })
    ]);
    const firstBodyA = firstResponseA.status() === 200 ? await firstResponseA.json() : null;
    const firstBodyB = firstResponseB.status() === 200 ? await firstResponseB.json() : null;
    const firstFinal = await (await clientA.get(firstSaveUrl, { headers })).json();
    console.log(`LAYOUT_FIRST_SAVE_EVIDENCE=${JSON.stringify({
      responseA: firstResponseA.status(), responseB: firstResponseB.status(), finalRevision: firstFinal.revision
    })}`);
    expect([firstResponseA.status(), firstResponseB.status()].sort()).toEqual([200, 409]);
    expect(firstFinal.revision).toBe(1);
    expect(firstFinal.nodes).toEqual((firstBodyA ?? firstBodyB).nodes);
  } finally {
    await clientA.dispose();
    await clientB.dispose();
    await rm(directory, { recursive: true, force: true });
    await rm(firstSaveDirectory, { recursive: true, force: true });
  }
});
