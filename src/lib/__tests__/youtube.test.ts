import { describe, expect, it } from "vitest";

import { normalizeYouTubeUrl } from "../youtube";

const ID = "dQw4w9WgXcQ";
const WATCH = `https://www.youtube.com/watch?v=${ID}`;

describe("normalizeYouTubeUrl", () => {
  it.each([
    [`https://www.youtube.com/watch?v=${ID}`, WATCH],
    [`https://youtube.com/watch?v=${ID}&list=PL123&index=2`, WATCH],
    [`https://m.youtube.com/watch?v=${ID}`, WATCH],
    [`https://youtu.be/${ID}`, WATCH],
    [`https://youtu.be/${ID}?si=abcdef`, WATCH],
    [`https://www.youtube.com/live/${ID}?feature=share`, WATCH],
    [`https://www.youtube.com/shorts/${ID}`, WATCH],
    [`https://www.youtube-nocookie.com/embed/${ID}`, WATCH],
    [`youtube.com/watch?v=${ID}`, WATCH],
    [`  https://youtu.be/${ID}  `, WATCH],
  ])("reads %s", (input, expected) => {
    expect(normalizeYouTubeUrl(input)).toBe(expected);
  });

  it("keeps a start time, in seconds", () => {
    expect(normalizeYouTubeUrl(`https://youtu.be/${ID}?t=2460`)).toBe(`${WATCH}&t=2460`);
    expect(normalizeYouTubeUrl(`https://www.youtube.com/watch?v=${ID}&t=41m5s`)).toBe(
      `${WATCH}&t=2465`,
    );
    expect(normalizeYouTubeUrl(`https://www.youtube.com/embed/${ID}?start=95`)).toBe(
      `${WATCH}&t=95`,
    );
    expect(normalizeYouTubeUrl(`https://youtu.be/${ID}?t=1h0m0s`)).toBe(`${WATCH}&t=3600`);
  });

  it.each([
    "",
    "not a url",
    `https://vimeo.com/${ID}`,
    `https://youtube.com.evil.example/watch?v=${ID}`,
    `https://evil.example/?u=https://youtu.be/${ID}`,
    "https://www.youtube.com/watch?v=short",
    "https://www.youtube.com/@club",
    `javascript:alert(1)//youtu.be/${ID}`,
    `ftp://youtu.be/${ID}`,
  ])("refuses %s", (input) => {
    expect(normalizeYouTubeUrl(input)).toBeNull();
  });
});
