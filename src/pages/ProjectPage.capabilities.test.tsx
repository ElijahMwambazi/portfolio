import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { ProjectPage } from "./ProjectPage";
import { projects } from "../content/projects";

function renderProject(slug: string) {
  const router = createMemoryRouter([{ path: "/work/:slug", element: <ProjectPage /> }], {
    initialEntries: [`/work/${slug}`],
  });
  render(<RouterProvider router={router} />);
}

describe("implementation status section", () => {
  it("renders each capability group with its items", () => {
    const project = projects.find((p) => p.capabilities?.length);
    expect(project, "at least one project declares capabilities").toBeDefined();
    renderProject(project!.slug);

    expect(screen.getByRole("heading", { level: 2, name: "Implementation status" })).toBeInTheDocument();
    for (const group of project!.capabilities!) {
      const region = screen.getByRole("region", { name: group.title });
      for (const item of group.items) {
        expect(within(region).getByText(item)).toBeInTheDocument();
      }
    }
  });

  it("is omitted for projects without capabilities", () => {
    const project = projects.find((p) => !p.capabilities?.length);
    expect(project).toBeDefined();
    renderProject(project!.slug);
    expect(screen.queryByRole("heading", { name: "Implementation status" })).not.toBeInTheDocument();
  });

  it("keeps planned and local-only work out of the shipped group", () => {
    const zm = projects.find((p) => p.slug === "zm-terminal")!;
    const titles = zm.capabilities!.map((g) => g.title);
    expect(titles).toEqual(
      expect.arrayContaining(["Local/internal use only", "Backend foundations, no API or UI yet", "Planned or blocked"]),
    );
    // Foundations must stay labelled as unconnected / without an API or UI until that is true on zm-terminal main.
    const foundations = zm.capabilities!.find((g) => g.title === "Backend foundations, no API or UI yet")!;
    expect(foundations.items.find((i) => i.startsWith("Freshness contract"))).toMatch(/not connected/);
    expect(foundations.items.find((i) => i.startsWith("Observability ledger"))).toMatch(/no API or UI/);
    // Production readiness may only ever be mentioned as a negation.
    const mentions = JSON.stringify(zm).match(/.{0,4}production[- ]ready/gi) ?? [];
    for (const m of mentions) expect(m.toLowerCase()).toMatch(/^not /);
  });
});
