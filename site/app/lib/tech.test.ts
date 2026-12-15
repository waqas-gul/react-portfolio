import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LAYERS } from "~/content/layers";
import { PROJECTS } from "~/content/projects";
import { techId } from "./tech";

describe("tool icons", () => {
  it("are named after the tool, whatever its version", () => {
    expect(techId("React")).toBe("react");
    expect(techId("React 19")).toBe("react");
    expect(techId("React Native 0.88")).toBe("react-native");
    expect(techId("Python 3.12–3.14")).toBe("python");
    expect(techId("Next.js 16")).toBe("next-js");
    expect(techId("HTML5")).toBe("html5");
    expect(techId("shadcn/ui")).toBe("shadcn-ui");
    expect(techId("GPT-4o (Azure AI)")).toBe("gpt-4o-azure-ai");
  });

  // The one icon file holds exactly the tools the site names: none missing, none left over.
  it("cover every tool the site names, and nothing else", () => {
    const sprite = readFileSync(new URL("./tech-icons.svg", import.meta.url), "utf8");
    const ids = [...sprite.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]!);
    const used = new Set([...LAYERS, ...PROJECTS].flatMap((x) => x.stack).map(techId));
    expect([...used].filter((id) => !ids.includes(id))).toEqual([]);
    expect(ids.filter((id) => !used.has(id))).toEqual([]);
  });
});
