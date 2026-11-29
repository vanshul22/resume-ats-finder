import { describe, expect, it } from "vitest";
import { DATE_RANGE, toMonthNumber, yearsCovered } from "@/lib/resume/dates";
import { parseResumeText } from "@/lib/resume/parse-text";
import { detectHeading } from "@/lib/resume/sections";
import { STRONG_RESUME } from "./fixtures";

describe("dates", () => {
  it.each(["Mar 2021 - Present", "2018–2022", "06/2020 to 08/2021", "January 2019 — March 2020", "Jan '20 - Dec '21"])(
    "recognises the range %s",
    (value) => expect(DATE_RANGE.test(value)).toBe(true),
  );

  it("does not treat a phone number as a date range", () => {
    expect(DATE_RANGE.test("+91 98765 43210")).toBe(false);
  });

  it("reads abbreviated years", () => {
    expect(toMonthNumber("Jan '20")).toBe(2020 * 12);
  });

  it("does not count overlapping jobs twice", () => {
    expect(
      yearsCovered([
        { start: "Jan 2020", end: "Jan 2022" },
        { start: "Jan 2021", end: "Jan 2022" },
      ]),
    ).toBe(2);
  });
});

describe("section headings", () => {
  it.each([
    ["EXPERIENCE", "experience"],
    ["Technical Skills:", "skills"],
    ["Licenses & Certifications", "certifications"],
    ["E D U C A T I O N", "education"],
  ])("maps %s", (line, key) => expect(detectHeading(line)).toBe(key));

  it("leaves sentences alone", () => {
    expect(detectHeading("I gained experience in many tools")).toBeNull();
  });
});

describe("offline parser", () => {
  const resume = parseResumeText(STRONG_RESUME);

  it("reads identity and contact details", () => {
    expect(resume.name).toBe("Asha Verma");
    expect(resume.headline).toBe("Frontend Developer");
    expect(resume.contact).toMatchObject({
      email: "asha.verma@example.com",
      phone: "+91 98765 43210",
      location: "Pune, India",
      linkedin: "linkedin.com/in/asha-verma",
      github: "github.com/ashaverma",
    });
  });

  it("groups roles with their dates and bullets", () => {
    expect(resume.experience).toHaveLength(2);
    expect(resume.experience[0]).toMatchObject({
      title: "Senior Frontend Developer",
      organization: "Lumen Labs",
      start: "Mar 2023",
      end: "Present",
    });
    expect(resume.experience[0].bullets).toHaveLength(3);
    expect(resume.experience[1].organization).toBe("Brightcart");
  });

  it("reads education and skill groups", () => {
    expect(resume.education[0].title).toContain("B.Tech");
    expect(resume.education[0].organization).toContain("Pune Institute of Technology");
    expect(resume.skills.map((g) => g.label)).toEqual(["Languages", "Frameworks", "Tools"]);
  });

  it("finds achievements when the file lost its bullet symbols", () => {
    const plain = parseResumeText(`Sam Lee
Experience
Software Developer, Northwind Digital
Jul 2023 - Present
Built reusable React components that cut delivery time by 30%.
Integrated REST APIs for billing used by 4000 customers
Web Developer Intern, Kite Studio
Jan 2023 - Jun 2023
Helped with testing before each release.
`);
    expect(plain.experience.map((e) => [e.title, e.organization, e.start, e.bullets.length])).toEqual([
      ["Software Developer", "Northwind Digital", "Jul 2023", 2],
      ["Web Developer Intern", "Kite Studio", "Jan 2023", 1],
    ]);
  });

  it("joins a bullet symbol that sits on its own line", () => {
    const split = parseResumeText("Sam Lee\nExperience\nAnalyst, Acme    2020 - 2022\n•\nCut report time by 40%.\n•\nHelped the team.\n");
    expect(split.experience[0].bullets).toEqual(["Cut report time by 40%.", "Helped the team."]);
  });

  it("rejoins bullets that wrapped onto a second line", () => {
    const wrapped = parseResumeText(`Sam Lee
Experience
Analyst, Acme    2020 - 2022
• Built a reporting pipeline that gathers figures from every regional
office and publishes them each morning.
`);
    expect(wrapped.experience[0].bullets).toEqual([
      "Built a reporting pipeline that gathers figures from every regional office and publishes them each morning.",
    ]);
  });
});
