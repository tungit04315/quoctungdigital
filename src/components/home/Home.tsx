import Overlays from "./Overlays";
import SiteHeader from "./SiteHeader";
import HeroSection from "./HeroSection";
import SaySection from "./SaySection";
import IntroSection from "./IntroSection";
import GlobeSection from "./GlobeSection";
import ShowcaseSection from "./ShowcaseSection";
import ServicesSection from "./ServicesSection";
import ReelSection from "./ReelSection";
import WhySection from "./WhySection";
import ProjectsSection from "./ProjectsSection";
import TickerSection from "./TickerSection";
import CustomersSection from "./CustomersSection";
import PackagesSection from "./PackagesSection";
import ProcessSection from "./ProcessSection";
import AppSection from "./AppSection";
import FeedbackSection from "./FeedbackSection";
import PartnersSection from "./PartnersSection";
import NewsSection from "./NewsSection";
import EpicSection from "./EpicSection";
import ContactSection from "./ContactSection";
import SiteFooter from "./SiteFooter";

import type { Service } from "@/lib/cms/services";

export default function Home({ services }: { services: Pick<Service, "title" | "desc" | "image">[] }) {
  return (
    <>
      <SiteHeader />
      <main className="hm-main" id="hm-main">
        <HeroSection />
        <SaySection />
        <IntroSection />
        <GlobeSection />
        <ShowcaseSection />
        <ServicesSection services={services} />
        <ReelSection />
        <WhySection />
        <ProjectsSection />
        <TickerSection />
        <CustomersSection />
        <PackagesSection />
        <ProcessSection />
        <AppSection />
        <FeedbackSection />
        <PartnersSection />
        <NewsSection />
        <EpicSection />
        <ContactSection needs={services.map((s) => s.title)} />
        <SiteFooter />
      </main>
      <Overlays />
    </>
  );
}
