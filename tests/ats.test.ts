import { describe, expect, it } from "vitest";
import { analyze } from "@/lib/ats/analyze";
import { requiredYears } from "@/lib/ats/checks";
import { countMatches, keywordsFromDescription, skillPatterns } from "@/lib/ats/keywords";
import { SKILLS } from "@/lib/ats/skills";
import { FIELDS, matchRole } from "@/lib/ats/taxonomy";
import { plainSignals, type Target } from "@/lib/ats/types";
import { CATEGORY_WEIGHTS } from "@/lib/ats/weights";
import { FRONTEND_JD, NURSE_JD, STRONG_RESUME, WEAK_RESUME } from "./fixtures";

const jd = (jobDescription: string): Target => ({ mode: "jd", jobDescription, jobTitle: "", fieldId: "software", roleId: "" });
const run = (text: string, target: Target, signals = plainSignals("pdf")) => analyze({ text, target, signals });
const skill = (name: string) => skillPatterns(SKILLS.find((s) => s.name === name)!);

describe("taxonomy", () => {
  it("only references skills that exist", () => {
    const known = new Set(SKILLS.map((s) => s.name));
    const unknown = FIELDS.flatMap((f) => f.roles.flatMap((r) => [...r.core, ...r.plus])).filter((n) => !known.has(n));
    expect(unknown).toEqual([]);
  });

  it("has no duplicate skill names", () => {
    const names = SKILLS.map((s) => s.name);
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });

  it("matches typed job titles to known roles", () => {
    expect(matchRole("Sr. Front End Engineer", "software")?.id).toBe("frontend");
    expect(matchRole("Underwater Basket Weaver")).toBeNull();
  });

  it("keeps each weight row at 100", () => {
    for (const row of Object.values(CATEGORY_WEIGHTS)) {
      expect(Object.values(row).reduce((a, b) => a + b, 0)).toBe(100);
    }
  });
});

describe("keyword matching", () => {
  it.each([
    ["Java", "JavaScript developer", 0],
    ["Java", "Java, Spring", 1],
    ["JavaScript", "Built with Node.js", 0],
    ["C++", "C++ and Python", 1],
    ["Go", "Ready to go the extra mile", 0],
    ["Go", "Languages: Python, Go, Rust", 1],
    ["REST APIs", "the rest of the team", 0],
    ["REST APIs", "Designed REST services", 1],
    ["Excel", "We want you to excel in sales", 0],
    ["React", "Built apps in React Native", 0],
    ["Kubernetes", "Deployed on k8s", 1],
  ])("%s in %j", (name, text, expected) => {
    expect(Math.min(countMatches(text, skill(name)), 1)).toBe(expected);
  });

  it("separates required skills from nice-to-haves", () => {
    const keywords = keywordsFromDescription(FRONTEND_JD);
    const find = (term: string) => keywords.find((k) => k.term === term);
    expect(find("React")?.required).toBe(true);
    expect(find("GraphQL")?.required).toBe(false);
    expect(find("React")!.weight).toBeGreaterThan(find("GraphQL")!.weight);
    expect(find("Recruitment")).toBeUndefined();
  });

  it("does not report pieces of a recognised skill as extra keywords", () => {
    const terms = keywordsFromDescription("Requirements: CI/CD pipelines, Next.js and REST APIs. Good CI/CD habits.").map((k) => k.term);
    expect(terms).toContain("CI/CD");
    expect(terms).not.toEqual(expect.arrayContaining(["CI"]));
    expect(terms).not.toEqual(expect.arrayContaining(["CD"]));
  });

  it("does not list the job title as a missing phrase", () => {
    const terms = keywordsFromDescription("Frontend Developer\nWe need a Frontend Developer who knows React.", "Frontend Developer").map((k) => k.term);
    expect(terms).not.toContain("frontend developer");
  });

  it("still picks up unfamiliar product names", () => {
    const terms = keywordsFromDescription("Requirements: experience with PostHog and cold chain compliance, cold chain audits.").map((k) => k.term);
    expect(terms).toEqual(expect.arrayContaining(["PostHog", "cold chain"]));
  });

  it("reads the years asked for", () => {
    expect(requiredYears("3+ years of experience with React")).toBe(3);
    expect(requiredYears("Experience: 5-8 years")).toBe(5);
    expect(requiredYears("We were founded 12 years ago.")).toBeNull();
  });
});

describe("scoring", () => {
  const strong = run(STRONG_RESUME, jd(FRONTEND_JD));

  it("scores a well matched resume highly", () => {
    expect(strong.overall).toBeGreaterThanOrEqual(80);
  });

  it("ranks a weak resume far below it", () => {
    expect(run(WEAK_RESUME, jd(FRONTEND_JD)).overall).toBeLessThan(35);
  });

  it("caps a polished resume aimed at the wrong job", () => {
    const wrong = run(STRONG_RESUME, jd(NURSE_JD));
    expect(wrong.overall).toBeLessThan(45);
    expect(wrong.cappedAt).not.toBeNull();
  });

  it("reports missing keywords", () => {
    const missing = strong.keywords.filter((k) => !k.found).map((k) => k.term);
    expect(missing).toEqual(expect.arrayContaining(["GraphQL", "AWS"]));
    expect(missing).not.toContain("React");
  });

  it("raises the score when a missing keyword is added", () => {
    const better = STRONG_RESUME.replace("REST APIs\n", "REST APIs, GraphQL, AWS\n");
    expect(run(better, jd(FRONTEND_JD)).overall).toBeGreaterThan(strong.overall);
  });

  it("lowers the score for a scanned, multi-column file", () => {
    const signals = { ...plainSignals("pdf"), usedOcr: true, multiColumn: true };
    expect(run(STRONG_RESUME, jd(FRONTEND_JD), signals).overall).toBeLessThan(strong.overall);
  });

  it("orders fixes by the points they recover", () => {
    const points = run(WEAK_RESUME, jd(FRONTEND_JD)).fixes.map((f) => f.points);
    expect(points).toEqual([...points].sort((a, b) => b - a));
  });

  it("never promises more points than are missing", () => {
    for (const report of [strong, run(WEAK_RESUME, jd(FRONTEND_JD))]) {
      const raw = report.categories.reduce((sum, c) => sum + (c.score * c.weight) / 100, 0);
      const promised = report.fixes.reduce((sum, f) => sum + f.points, 0);
      expect(promised).toBeLessThanOrEqual(100 - raw + 1.5);
    }
  });

  it("scores against a job title alone", () => {
    const report = run(STRONG_RESUME, { ...jd(""), mode: "title", roleId: "frontend" });
    expect(report.targetLabel).toBe("Frontend Developer");
    expect(report.overall).toBeGreaterThan(70);
  });

  it("skips keyword and file checks when there is nothing to judge", () => {
    const report = run(STRONG_RESUME, { ...jd(""), mode: "general" }, plainSignals("paste"));
    expect(report.categories.map((c) => c.id)).toEqual(["content", "structure"]);
    expect(report.categories.reduce((sum, c) => sum + c.weight, 0)).toBeCloseTo(100);
  });

  it("stays within 0 and 100 for empty input", () => {
    const report = run("", jd(""));
    expect(report.overall).toBeGreaterThanOrEqual(0);
    expect(report.overall).toBeLessThanOrEqual(20);
  });
});
