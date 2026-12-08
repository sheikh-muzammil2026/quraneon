import ContactComponent from "@/components/public/contact/ContactComponent";
import { siteConfig } from "@/config/siteConfig";

export const metadata = {
  title: siteConfig.pageMetadata.contact.title,
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#E3F2FD] dark:bg-[#081226] flex items-center justify-center">
      <div className="w-full">
        <ContactComponent
          contactConfig={siteConfig.contact}
          contactSubjects={siteConfig.contactSubjects}
        />
      </div>
    </div>
  );
}
