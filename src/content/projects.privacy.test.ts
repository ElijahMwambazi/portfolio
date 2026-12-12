import { describe, expect, it } from "vitest";
import { projects } from "./projects";

// Repositories that are private on GitHub. Work entries may describe them,
// but must never link to them: visitors would hit a 404, and a link implies
// the source is open. Remove a name only after the repository is public.
const PRIVATE_REPOS = ["ai-dev-stack", "agentic-dev-skills"];

describe("private repositories", () => {
  const hrefs = projects.flatMap((p) =>
    [p.githubUrl, p.liveUrl, p.release?.repo, p.release?.fallbackUrl, ...(p.links ?? []).map((l) => l.href)]
      .filter((h): h is string => Boolean(h))
      .map((href) => ({ slug: p.slug, href })),
  );

  for (const repo of PRIVATE_REPOS) {
    it(`no Work entry links to ${repo}`, () => {
      const pattern = new RegExp(`(^|/)${repo}(/|$|\\.git|#|\\?)`, "i");
      expect(hrefs.filter(({ href }) => pattern.test(href))).toEqual([]);
    });
  }

  it("private-repo entries have no GitHub link or downloads", () => {
    for (const slug of PRIVATE_REPOS) {
      const project = projects.find((p) => p.slug === slug);
      expect(project, `${slug} entry exists`).toBeDefined();
      expect(project!.githubUrl).toBeUndefined();
      expect(project!.release).toBeUndefined();
    }
  });
});
