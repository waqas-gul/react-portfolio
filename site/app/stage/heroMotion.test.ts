import { describe, expect, it } from "vitest";
import { heroMotionValues } from "./heroMotion";

describe("hero motion", () => {
  it("is the identity at rest", () => {
    expect(heroMotionValues(0, 0, 0, false)).toEqual({
      portraitTransform: "translate3d(0.00px, 0.00px, 0) scale(1.0000)",
      portraitOpacity: "1.000",
      imgTranslate: "0.00px 0.00px",
      capOpacity: "1.000",
      textOpacity: "1.000",
      factsOpacity: "1.000",
    });
  });

  it("lifts and fades the portrait, and clears the text, by the end of the travel", () => {
    const v = heroMotionValues(1, 0, 0, false);
    expect(v.portraitTransform).toBe("translate3d(0.00px, -48.00px, 0) scale(0.9300)");
    expect(v.portraitOpacity).toBe("0.150");
    expect(v.capOpacity).toBe("0.000");
    expect(v.textOpacity).toBe("0.000");
    expect(v.factsOpacity).toBe("0.000");
    // The facts lie in the mark's path, so they go before the rest of the text.
    const mid = heroMotionValues(0.2, 0, 0, false);
    expect(Number(mid.factsOpacity)).toBeLessThan(Number(mid.textOpacity));
  });

  it("on phones keeps the text and holds the photograph until it leaves the top", () => {
    const early = heroMotionValues(0.4, 0, 0, true);
    expect(early.textOpacity).toBe("");
    expect(early.factsOpacity).toBe("");
    expect(early.portraitOpacity).toBe("1.000");
    expect(heroMotionValues(0.7, 0, 0, true).portraitOpacity).toBe("0.550");
    expect(heroMotionValues(1, 0, 0, true).portraitOpacity).toBe("0.010");
  });

  it("moves the portrait against the pointer and the photograph with it", () => {
    const v = heroMotionValues(0, 1, -1, false);
    expect(v.portraitTransform).toBe("translate3d(-9.00px, 6.00px, 0) scale(1.0000)");
    expect(v.imgTranslate).toBe("5.00px -4.00px");
  });

  it("never writes negative zero", () => {
    const v = heroMotionValues(0, -0.0001, -0.0001, false);
    expect(v.portraitTransform).not.toContain("-0.00");
    expect(v.imgTranslate).not.toContain("-0.00");
  });
});
