// .github/workflows/docker.yml is text, so its contract is asserted here: the
// image is built from docker/Dockerfile for both processors, published to
// ghcr.io on pushes and not on pull requests, gated by the test and e2e jobs,
// and both run on the Bun the image is pinned to. Actions itself is not run here.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { fromImage, instructions } from "../helpers/dockerfile";

const root = join(import.meta.dirname, "..", "..");
const workflow = Bun.YAML.parse(readFileSync(join(root, ".github", "workflows", "docker.yml"), "utf8")) as Workflow;
const dockerfile = readFileSync(join(root, "docker", "Dockerfile"), "utf8");

type Step = { uses?: string; run?: string; id?: string; name?: string; if?: string; env?: Record<string, string>; with?: Record<string, string> };
type Workflow = {
  on: { push?: { branches?: string[]; tags?: string[] }; pull_request?: unknown };
  permissions?: Record<string, string>;
  concurrency?: { group?: string; "cancel-in-progress"?: boolean };
  jobs: Record<string, Job>;
};
type Job = {
  needs?: string | string[];
  if?: string;
  "runs-on"?: string;
  "timeout-minutes"?: number;
  strategy?: { matrix?: { include?: Record<string, string>[] } };
  permissions?: Record<string, string>;
  outputs?: Record<string, string>;
  steps: Step[];
};

/** The step whose `uses` starts with `action`, or undefined. Pure. */
export function stepUsing(steps: readonly Step[], action: string): Step | undefined {
  return steps.find((step) => step.uses?.startsWith(action));
}

const { test: testJob, e2e, version, build: buildJob, image } = workflow.jobs;
const build = stepUsing(buildJob!.steps, "docker/build-push-action")!;
const meta = stepUsing(version!.steps, "docker/metadata-action")!;
const bump = version!.steps.find((step) => step.id === "bump")!;
const record = version!.steps.find((step) => step.name?.startsWith("commit the version"))!;
const joinParts = image!.steps.find((step) => step.name?.startsWith("join the two images"))!;
const release = image!.steps.find((step) => step.name === "publish the release")!;

describe("triggers", () => {
  test("runs on pushes to main and v* tags, and on pull requests", () => {
    expect(workflow.on.push?.branches).toEqual(["main"]);
    expect(workflow.on.push?.tags).toEqual(["v*"]);
    expect(workflow.on.pull_request).toBeDefined();
  });

  test("may write packages", () => {
    expect(workflow.permissions?.packages).toBe("write");
  });
});

// A hung build once held the queue for GitHub's default six hours.
test("every job has a time limit", () => {
  for (const [name, job] of Object.entries(workflow.jobs)) expect(job["timeout-minutes"], name).toBeGreaterThan(0);
});

describe("test job", () => {
  test("installs from the lockfile, typechecks, tests and lints", () => {
    const runs = testJob!.steps.map((step) => step.run).filter(Boolean);
    expect(runs).toEqual(["bun install --frozen-lockfile", "bun run check", "bun run test", "bun run lint"]);
  });

  test("runs the Bun the image is pinned to", () => {
    const pinned = fromImage(instructions(dockerfile).find((line) => /^FROM\s/i.test(line))!).split(":")[1];
    expect(stepUsing(testJob!.steps, "oven-sh/setup-bun")?.with?.["bun-version"]).toBe(pinned);
  });
});

// The built app in a real browser, beside the vitest gate rather than after it.
describe("e2e job", () => {
  test("installs from the lockfile and Chromium with its system libraries, then runs the e2e specs", () => {
    const runs = e2e!.steps.map((step) => step.run).filter(Boolean);
    expect(runs).toEqual(["bun install --frozen-lockfile", "bunx playwright install --with-deps chromium", "bun run e2e"]);
  });

  test("runs the Bun the image is pinned to", () => {
    const pinned = fromImage(instructions(dockerfile).find((line) => /^FROM\s/i.test(line))!).split(":")[1];
    expect(stepUsing(e2e!.steps, "oven-sh/setup-bun")?.with?.["bun-version"]).toBe(pinned);
  });

  test("keeps the report and traces when it fails", () => {
    const upload = stepUsing(e2e!.steps, "actions/upload-artifact")!;
    expect(upload.if).toBe("failure()");
    expect(upload.with?.path).toContain("playwright-report");
    expect(upload.with?.path).toContain("test-results");
  });
});

describe("build and image jobs", () => {
  test("wait for the tests and the e2e specs, then the version, then both builds", () => {
    expect(version!.needs).toEqual(["test", "e2e"]);
    expect(buildJob!.needs).toEqual(["version"]);
    expect(image!.needs).toEqual(["version", "build"]);
  });

  test("builds docker/Dockerfile from the repo root for amd64 and arm64", () => {
    expect(build.with?.context).toBe(".");
    expect(build.with?.file).toBe("docker/Dockerfile");
    expect(build.with?.platforms).toBe("linux/${{ matrix.arch }}");
  });

  test("builds each on a machine of its own kind, since emulating arm64 hung", () => {
    expect(buildJob!["runs-on"]).toBe("${{ matrix.runner }}");
    expect(buildJob!.strategy?.matrix?.include).toEqual([
      { arch: "amd64", runner: "ubuntu-latest" },
      { arch: "arm64", runner: "ubuntu-24.04-arm" },
    ]);
    expect(stepUsing(buildJob!.steps, "docker/setup-qemu-action")).toBeUndefined();
  });

  test("joins the two under the image's tags", () => {
    expect(build.with?.tags).toBe("ghcr.io/${{ github.repository }}:${{ needs.version.outputs.name }}-${{ matrix.arch }}");
    expect(joinParts.env?.PART).toBe("ghcr.io/${{ github.repository }}:${{ needs.version.outputs.name }}");
    expect(joinParts.env?.TAGS).toBe("${{ needs.version.outputs.tags }}");
    expect(joinParts.run).toContain('"$PART-amd64" "$PART-arm64"');
  });

  test("publishes to ghcr.io under the repository's name, latest on main, except for pull requests", () => {
    expect(meta.with?.images).toBe("ghcr.io/${{ github.repository }}");
    expect(meta.with?.tags).toContain("type=raw,value=latest,enable={{is_default_branch}}");
    expect(build.with?.push).toBe("${{ github.event_name != 'pull_request' }}");
    expect(stepUsing(buildJob!.steps, "docker/login-action")?.if).toBe("github.event_name != 'pull_request'");
    expect(image!.if).toBe("github.event_name != 'pull_request'");
  });
});

// The version is bumped before the build so the image carries it, and the
// commit and tag are pushed before it, atomically, so a push to main during the
// run stops the job before anything is published under a number main never
// recorded. scripts/version.ts owns the size of the bump.
describe("version bump", () => {
  test("runs the bumper, on a push to main only", () => {
    expect(bump.run).toBe("bun run version:next");
    expect(bump.if).toBe("github.event_name == 'push' && github.ref == 'refs/heads/main'");
  });

  test("bumps, commits, then hands that commit to the build, so no image is published under an unrecorded number", () => {
    const commit = version!.steps.find((step) => step.id === "commit")!;
    const order = version!.steps.indexOf.bind(version!.steps);
    expect(order(record)).toBeGreaterThan(order(bump));
    expect(order(commit)).toBeGreaterThan(order(record));
    expect(version!.outputs?.commit).toBe("${{ steps.commit.outputs.commit }}");
    for (const job of [buildJob!, image!]) {
      expect(stepUsing(job.steps, "actions/checkout")?.with?.ref).toBe("${{ needs.version.outputs.commit }}");
    }
  });

  test("checks out the whole history, since the bumper reads the commits since the last tag", () => {
    expect(stepUsing(version!.steps, "actions/checkout")?.with?.["fetch-depth"]).toBe(0);
    expect(stepUsing(image!.steps, "actions/checkout")?.with?.["fetch-depth"]).toBe(0);
  });

  test("runs the bumper on the Bun the image is pinned to", () => {
    const pinned = fromImage(instructions(dockerfile).find((line) => /^FROM\s/i.test(line))!).split(":")[1];
    expect(stepUsing(version!.steps, "oven-sh/setup-bun")?.with?.["bun-version"]).toBe(pinned);
    expect(stepUsing(image!.steps, "oven-sh/setup-bun")?.with?.["bun-version"]).toBe(pinned);
  });

  test("tags the image with the new version as well as latest", () => {
    // priority=1000 outranks latest's default 200, so org.opencontainers.image.version is the number, not "latest".
    expect(meta.with?.tags).toContain("type=raw,value=${{ steps.bump.outputs.version }},priority=1000,enable=${{ steps.bump.outputs.version != '' }}");
  });

  test("writes the commit and its v tag back to main, skipping CI so it does not loop", () => {
    expect(record.if).toBe("steps.bump.outputs.version != ''");
    expect(record.run).toContain("[skip ci]");
    // Annotated and named on the push: a lightweight tag is not pushed by
    // --follow-tags, which is how v1.0.1 shipped an image but no tag.
    expect(record.run).toContain('git tag -a "v$VERSION"');
    expect(record.run).toContain('git push --atomic origin HEAD:main "refs/tags/v$VERSION"');
  });

  test("publishes the tag as a release, with notes written from the commits since the last finished one", () => {
    expect(release.if).toBe("needs.version.outputs.version != ''");
    expect(release.run).toContain('gh release create "v$VERSION"');
    expect(release.run).toContain("last=$(gh release list");
    expect(release.run).toContain('bun run --silent version:notes "$last" > "$RUNNER_TEMP/notes.md"');
    expect(release.run).toContain('--notes-file "$RUNNER_TEMP/notes.md"');
    expect(release.run).toContain("--generate-notes");
    expect(release.env?.GH_TOKEN).toBe("${{ secrets.GITHUB_TOKEN }}");
    expect(image!.steps.indexOf(release)).toBeGreaterThan(image!.steps.indexOf(joinParts));
  });

  test("may write to the repository, and only one release runs at a time", () => {
    expect(version!.permissions?.contents).toBe("write");
    expect(image!.permissions?.contents).toBe("write");
    expect(workflow.concurrency?.group).toBe("docker-${{ github.ref }}");
    expect(workflow.concurrency?.["cancel-in-progress"]).toBe(false);
  });
});
