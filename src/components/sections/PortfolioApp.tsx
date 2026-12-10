import { MotionPrefsProvider } from "@/hooks/useReducedMotion";
import { useLenis } from "@/hooks/useLenis";
import { PageLoader } from "@/components/chrome/PageLoader";
import { Navbar } from "@/components/chrome/Navbar";
import { ScrollProgressEdge } from "@/components/chrome/ScrollProgressEdge";
import { UtilityDock } from "@/components/chrome/UtilityDock";
import { OpeningHero } from "@/components/sections/OpeningHero";
import { PhilosophySection } from "@/components/sections/PhilosophySection";
import { CraftChapters } from "@/components/sections/CraftChapters";
import { ProjectsShowcase } from "@/components/sections/ProjectsShowcase";
import { WorkCollageTunnel } from "@/components/sections/WorkCollageTunnel";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { LatestPostsStrip } from "@/components/sections/LatestPostsStrip";
import { ClosingCta } from "@/components/sections/ClosingCta";

function PortfolioShell() {
  useLenis(true);

  return (
    <>
      <PageLoader />
      <Navbar activeRoute="home" />
      <ScrollProgressEdge />
      <main id="main-content">
        <OpeningHero />
        <PhilosophySection />
        <CraftChapters />
        <ProjectsShowcase />
        <WorkCollageTunnel />
        <ExperienceSection />
        <LatestPostsStrip />
      </main>
      <ClosingCta />
      <UtilityDock />
    </>
  );
}

export function PortfolioApp() {
  return (
    <MotionPrefsProvider>
      <PortfolioShell />
    </MotionPrefsProvider>
  );
}
