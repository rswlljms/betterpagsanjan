import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import proposals from "../data/projects/proposals-records.json";
import zonal from "../data/zonal-values/records.json";
import { runSync } from "./sync-bettergov";

async function check() {
  const root = await mkdtemp(join(tmpdir(), "betterpagsanjan-sync-"));
  const args = ["--out-dir", root, "--input", root];
  const stage = (dataset = "all") =>
    runSync([...args, "--dataset", dataset], root);
  const apply = () => runSync([...args, "--apply"], root);
  const proposalPath = join(root, "data/projects/proposals-records.json");
  const zonalPath = join(root, "data/zonal-values/records.json");
  const input = join(root, "hgab-2027.json");
  const dpwh = join(root, "dpwh-0403419000.json");
  const originalFetch = globalThis.fetch;
  try {
    await mkdir(join(root, "data/projects"), { recursive: true });
    await mkdir(join(root, "data/zonal-values"));
    await writeFile(proposalPath, JSON.stringify(proposals));
    await writeFile(zonalPath, JSON.stringify(zonal));
    await writeFile(join(root, "data/projects/dpwh-records.json"), "[]");
    await writeFile(join(root, "zonal-0403419000.json"), JSON.stringify(zonal));
    await writeFile(
      dpwh,
      JSON.stringify({ data: { rows: [{ infraYear: 2026 }] } }),
    );
    const reviewed = proposals.toReversed();
    await writeFile(input, JSON.stringify(reviewed));
    await stage();
    const status = async () =>
      JSON.parse(await readFile(join(root, "dpwh-status.staged.json"), "utf8"));
    assert.equal((await status()).fy2026Count, 1);

    // A changed feed after review must never become the applied snapshot.
    await writeFile(input, JSON.stringify(proposals.slice(0, 1)));
    const stagedZonal = join(root, "zonal-values.staged.json");
    await writeFile(
      stagedZonal,
      JSON.stringify({ ...zonal, sourceSheet: "changed" }),
    );
    await assert.rejects(apply, /changed since review/);
    assert.equal(
      await readFile(proposalPath, "utf8"),
      JSON.stringify(proposals),
    );
    await writeFile(stagedZonal, JSON.stringify(zonal));
    await apply();
    assert.deepEqual(
      JSON.parse(await readFile(proposalPath, "utf8")),
      reviewed,
    );
    await stage();
    await assert.rejects(apply, /missing reviewed records/);
    assert.deepEqual(
      JSON.parse(await readFile(proposalPath, "utf8")),
      reviewed,
    );
    await writeFile(
      input,
      JSON.stringify([{ ...proposals[0], id: "test-new", location: null }]),
    );
    await assert.rejects(stage, /Missing reviewed location/);
    await writeFile(dpwh, "{}");
    await assert.rejects(() => stage("dpwh"), /contract rows/);
    globalThis.fetch = async () =>
      Response.json({ data: { latest_version_date: "2026-01-01" } });
    await runSync(["--out-dir", root, "--dataset", "dpwh"], root);
    assert.equal((await status()).fy2026Count, null);
    assert.equal((await status()).upstreamTotalCount, null);
    console.log("Offline snapshot checks passed.");
  } finally {
    globalThis.fetch = originalFetch;
    await rm(root, { recursive: true, force: true });
  }
}

void check();
