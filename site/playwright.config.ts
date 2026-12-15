import { defineConfig, devices } from "@playwright/test";

// End-to-end checks against the pre-rendered production build (npm run build first).
// Uses the installed Google Chrome. The server runs on 4174 so it never collides with the
// review preview on 4173.

const GPU = [
  "--enable-gpu",
  "--ignore-gpu-blocklist",
  "--use-angle=d3d11",
  "--enable-unsafe-swiftshader",
];
const desktop = { viewport: { width: 1440, height: 900 } };

export default defineConfig({
  testDir: "tests",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  // The site follows the device's light or dark setting; the suite runs dark unless a test asks
  // for the light theme.
  use: { baseURL: "http://127.0.0.1:4174", channel: "chrome", colorScheme: "dark" },
  webServer: {
    command: "node scripts/serve.mjs --port 4174",
    url: "http://127.0.0.1:4174/",
    reuseExistingServer: true,
  },
  projects: [
    { name: "desktop", use: { ...desktop, launchOptions: { args: GPU } } },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], channel: "chrome", launchOptions: { args: GPU } },
    },
    { name: "reduced-motion", use: { ...desktop, reducedMotion: "reduce" } },
    {
      name: "no-webgl",
      use: { ...desktop, launchOptions: { args: ["--disable-webgl", "--disable-3d-apis"] } },
    },
  ],
});
