import { siteConfig } from "@/config/siteConfig";
import AboutSection from "@/components/public/about/AboutSection";

export const metadata = {
  title: `About Us & Mission | ${siteConfig.identity.name.en}`,
  description: siteConfig.identity.description.en,
};

export default function AboutPage() {
  return <AboutSection isFullPage={true} />;
}
