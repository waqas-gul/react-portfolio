import { Hero } from "~/components/Hero";
import { HomeMore } from "~/components/HomeMore";
import { Layers } from "~/components/Layers";
import { SelectedWork } from "~/components/SelectedWork";
import { Stage } from "~/stage/Stage";
import { StageProvider, useStage } from "~/stage/StageContext";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: "Waqas Gul · Full-stack software engineer and product builder" },
  {
    name: "description",
    content:
      "Mobile, web and desktop apps, the services and cloud behind them, and the Bluetooth hardware they talk to. Planned, built and shipped.",
  },
];

function StageWrap() {
  const { tier } = useStage();
  return (
    <div className="stage-wrap" data-tier={tier}>
      <Stage />
      <div className="stage-content">
        <Hero />
        <Layers />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <StageProvider>
      <StageWrap />
      <SelectedWork />
      <HomeMore />
    </StageProvider>
  );
}
