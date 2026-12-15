import type { CSSProperties } from "react";
import { CaseEnd, CaseHero, FeatureList, NextProject, SectionHead } from "~/components/CaseKit";
import { CompareSlider } from "~/components/CompareSlider";
import { Browser, loadShots, Phone } from "~/components/Devices";
import { bySlug } from "~/content/projects";
import type { Route } from "./+types/beautypick";
import "~/styles/cases.css";

const p = bySlug("beautypick")!;
// Captures of the client's live site, published with approval (14 December 2026).
const SHOTS = loadShots(
  import.meta.glob("../../media/beautypick.json", { eager: true, import: "default" }),
);

export const meta: Route.MetaFunction = () => [
  { title: "BeautyPick · Case study · Waqas Gul" },
  { name: "description", content: p.line },
];

// Presentation: a mirror. The same page in English and Arabic, one over the other, with a handle
// to move between them; then the two phones side by side, mirrored.

export default function BeautyPick() {
  const pairs = Object.keys(SHOTS)
    .filter((k) => /^bp-en-desktop-\d+$/.test(k))
    .sort()
    .slice(1)
    .map((k) => [k, k.replace("-en-", "-ar-")] as const)
    .filter(([, ar]) => SHOTS[ar]);
  return (
    <article
      className="case case--bp"
      style={
        {
          "--room": "#120F10",
          "--room-accent": "#E0569A",
          "--room-day": "#FAF2F5",
        } as CSSProperties
      }
    >
      <CaseHero p={p}>
        <div className="bp-hero" style={{ viewTransitionName: "beautypick-media" }}>
          <div className="bp-hero__frame browser">
            <div className="browser__bar" aria-hidden="true">
              <span className="browser__dots">
                <i />
                <i />
                <i />
              </span>
              <span className="browser__url t-value">beautypick.online</span>
            </div>
            <CompareSlider
              a={SHOTS["bp-en-desktop-01"]}
              b={SHOTS["bp-ar-desktop-01"]}
              aLabel="English · left to right"
              bLabel="العربية · right to left"
              label="Move between the English and Arabic versions of the BeautyPick home page"
            />
          </div>
          {SHOTS["bp-en-desktop-01"] && SHOTS["bp-ar-desktop-01"] && (
            <p className="t-value case__note">
              Captures of the public site, 11 December 2026. Drag the handle, or use the arrow keys.
            </p>
          )}
        </div>
      </CaseHero>

      <section className="band bp-mirror" aria-labelledby="mirror-h">
        <div className="wrap">
          <SectionHead label="Bilingual" title="Two directions, one product." id="mirror-h">
            <p className="t-body">
              The site runs in Arabic and English, and the layout mirrors with the language:
              navigation, reading order and alignment flip for right to left.
            </p>
          </SectionHead>
          <div className="bp-phones">
            <Phone
              shotId="bp-en-mobile-01"
              what="Home page in English, on a phone"
              shots={SHOTS}
              className="bp-phones__en"
            />
            <span className="bp-phones__axis" aria-hidden="true" />
            <Phone
              shotId="bp-ar-mobile-01"
              what="Home page in Arabic, on a phone"
              shots={SHOTS}
              className="bp-phones__ar"
            />
          </div>
        </div>
      </section>

      {pairs.length > 0 && (
        <section className="band bp-pairs" aria-labelledby="pairs-h">
          <div className="wrap">
            <SectionHead label="Sections" title="The same story in both languages." id="pairs-h" />
            <ol className="bp-pairs__list">
              {pairs.map(([en, ar]) => (
                <li key={en} className="bp-pair" data-reveal>
                  <Browser
                    shotId={en}
                    what="English section"
                    shots={SHOTS}
                    url="beautypick.online/en"
                  />
                  <Browser
                    shotId={ar}
                    what="Arabic section"
                    shots={SHOTS}
                    url="beautypick.online/ar"
                  />
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="band" aria-labelledby="feat-h">
        <div className="wrap bd-feat">
          <div>
            <p className="t-label">The platform</p>
            <h2 id="feat-h" className="t-title">
              Brands fund, creators apply, work gets paid.
            </h2>
            <p className="t-body" style={{ marginTop: 20 }}>
              Brands fund campaigns, creators apply, and payment is released as work is approved. It
              runs on the web and as a mobile app.
            </p>
            <p className="t-body" style={{ marginTop: 16 }}>
              One Turborepo monorepo holds the NestJS API, the Next.js site and the Expo app. The
              types, the validation rules and the Arabic and English messages are shared packages,
              so all three speak the same language, in both senses.
            </p>
          </div>
          <FeatureList items={p.features} />
        </div>
      </section>

      <CaseEnd p={p} />
      <NextProject p={p} />
    </article>
  );
}
