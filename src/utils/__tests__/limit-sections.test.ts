import { limitSections } from "@/utils/care-reminders";

const sections = [
  { key: "overdue", items: [1, 2, 3] },
  { key: "today", items: [4, 5] },
  { key: "upcoming", items: [6] },
];

describe("limitSections", () => {
  it("fills sections in order up to the limit and drops empty ones", () => {
    expect(limitSections(sections, 4)).toEqual([
      { key: "overdue", items: [1, 2, 3], visibleItems: [1, 2, 3] },
      { key: "today", items: [4, 5], visibleItems: [4] },
    ]);
  });

  it("shows everything when the limit exceeds the total", () => {
    expect(
      limitSections(sections, 60).map((section) => section.visibleItems),
    ).toEqual([[1, 2, 3], [4, 5], [6]]);
  });

  it("shows nothing for a zero limit", () => {
    expect(limitSections(sections, 0)).toEqual([]);
  });
});
