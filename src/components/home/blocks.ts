import type { ReactNode } from "react";
import AppSection from "./AppSection";
import ContactSection from "./ContactSection";
import CustomersSection from "./CustomersSection";
import EpicSection from "./EpicSection";
import FeedbackSection from "./FeedbackSection";
import GlobeSection from "./GlobeSection";
import HeroSection from "./HeroSection";
import IntroSection from "./IntroSection";
import NewsSection from "./NewsSection";
import Overlays from "./Overlays";
import PackagesSection from "./PackagesSection";
import PartnersSection from "./PartnersSection";
import ProcessSection from "./ProcessSection";
import ProjectsSection from "./ProjectsSection";
import ReelSection from "./ReelSection";
import SaySection from "./SaySection";
import ServicesSection from "./ServicesSection";
import ShowcaseSection from "./ShowcaseSection";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import TickerSection from "./TickerSection";
import WallSection from "./WallSection";
import WhySection from "./WhySection";

// Thứ tự ở đây là thứ tự mặc định trên trang.
export const SECTIONS: Record<string, () => ReactNode> = {
  hero: HeroSection, wall: WallSection, say: SaySection, intro: IntroSection, globe: GlobeSection, showcase: ShowcaseSection, services: ServicesSection,
  reel: ReelSection, why: WhySection, projects: ProjectsSection, ticker: TickerSection, customers: CustomersSection, packages: PackagesSection,
  process: ProcessSection, app: AppSection, feedback: FeedbackSection, partners: PartnersSection, news: NewsSection, epic: EpicSection,
  contact: ContactSection, footer: SiteFooter, header: SiteHeader, overlays: Overlays,
};
