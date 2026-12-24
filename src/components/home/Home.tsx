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

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="hm-main" id="hm-main">
        <HeroSection />
        <SaySection />
        <IntroSection />
        <GlobeSection />
        <ShowcaseSection />
        <ServicesSection />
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
        <ContactSection />
        <SiteFooter />
      </main>
      <Overlays />
    </>
  );
}
