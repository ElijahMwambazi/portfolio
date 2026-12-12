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
    // 2010–2013 monthly FX: code (API and UI read path) is done; only the database import is pending.
    const monthly = zm.capabilities!.flatMap((g) => g.items.map((item) => ({ group: g.title, item })))
      .filter(({ item }) => item.includes("2010–2013"));
    expect(monthly).toHaveLength(1);
    expect(monthly[0].group).toBe("Implemented, not yet imported");
    expect(monthly[0].item).toMatch(/monthly API/);
    expect(monthly[0].item).toMatch(/migration 013/);
    expect(foundations.items.some((i) => i.includes("2010–2013"))).toBe(false);
    // Production readiness may only ever be mentioned as a negation.
    const mentions = JSON.stringify(zm).match(/.{0,4}production[- ]ready/gi) ?? [];
    for (const m of mentions) expect(m.toLowerCase()).toMatch(/^not /);
  });

  it("separates the live BTC/ZMW input from stored-only derivations", () => {
    const zm = projects.find((p) => p.slug === "zm-terminal")!;
    const derived = zm.faq!.find((f) => f.question.includes("DERIVED"))!.answer;
    expect(derived).toMatch(/OIL ZM and COPPER ZM are computed on request from stored data only/);
    expect(derived).toMatch(/Live BTC\/ZMW multiplies the current Bitstamp ticker by the latest stored BoZ mid/);
    expect(derived).toMatch(/historical BTC\/ZMW multiplies stored/);
    // BTC/ZMW must never again be lumped in with the stored-only instruments.
    expect(derived).not.toMatch(/BTC\/ZMW[^.]*from stored (inputs|data) only|COPPER ZM and BTC\/ZMW are computed/);
  });
});
