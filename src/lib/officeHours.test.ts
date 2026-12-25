import { describe, expect, it } from "vitest";
import { officeStatus } from "./officeHours";

// Gaborone is two hours ahead of UTC all year.
const at = (iso: string) => officeStatus(new Date(iso));

describe("officeStatus", () => {
  it("is open from 8:00 until just before 17:00 on a weekday, Gaborone time", () => {
    expect(at("2026-11-04T06:00:00Z")).toEqual({ open: true, text: "We're open now, until 17:00 in Gaborone" });
    expect(at("2026-11-04T14:59:00Z").open).toBe(true);
  });

  it("uses Gaborone's clock, not the visitor's", () => {
    // 05:59 UTC is 07:59 in Gaborone, and 15:00 UTC is 17:00.
    expect(at("2026-11-04T05:59:00Z").open).toBe(false);
    expect(at("2026-11-04T15:00:00Z").open).toBe(false);
  });

  it("says when it next opens", () => {
    expect(at("2026-11-04T04:00:00Z").text).toBe("We're closed now. We open today at 8:00 in Gaborone");
    expect(at("2026-11-04T16:00:00Z").text).toBe("We're closed now. We open tomorrow at 8:00 in Gaborone");
    // Thursday evening opens Friday; Friday evening and the weekend open Monday.
    expect(at("2026-11-05T16:00:00Z").text).toContain("tomorrow");
    expect(at("2026-11-06T16:00:00Z").text).toContain("on Monday");
    expect(at("2026-11-07T10:00:00Z").text).toContain("on Monday");
    expect(at("2026-11-08T10:00:00Z").text).toContain("on Monday");
  });

  it("is closed all day on a public holiday", () => {
    // Christmas Day 2026 is a Friday, and so is New Year's Day 2027.
    expect(at("2026-12-25T09:42:00Z")).toEqual({ open: false, text: "We're closed now. We open on Monday at 8:00 in Gaborone" });
    expect(at("2027-01-01T04:00:00Z").text).toContain("on Monday");
    // Botswana Day and the day after, a Thursday and a Friday.
    expect(at("2027-09-30T10:00:00Z").open).toBe(false);
    expect(at("2027-10-01T10:00:00Z").open).toBe(false);
  });

  it("skips holidays when it says when it next opens", () => {
    // The evening before a one-day holiday midweek.
    expect(at("2027-06-30T16:00:00Z").text).toContain("on Friday");
    // On that holiday, the next day is a normal one.
    expect(at("2027-07-01T10:00:00Z").text).toContain("tomorrow");
    // The evening before Good Friday: Easter Monday is closed too.
    expect(at("2027-03-25T16:00:00Z").text).toContain("on Tuesday");
    // The weekend before the two President's Day holidays.
    expect(at("2027-07-17T10:00:00Z").text).toContain("on Wednesday");
    // Boxing Day 2027 is a Sunday, so the Monday after is a holiday.
    expect(at("2027-12-26T10:00:00Z").text).toContain("on Tuesday");
  });

  it("uses Gaborone's date for a holiday, not the visitor's", () => {
    // 22:30 UTC on 30 June is already 1 July in Gaborone.
    expect(at("2027-06-30T22:30:00Z").text).toContain("tomorrow");
  });
});
