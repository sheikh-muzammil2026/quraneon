import Navbar from "@/components/public/shared/navbar/navbar";
import BottomNavbar from "@/components/layout/BottomNavbar";
import Footer from "@/components/public/shared/footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import FloatingChatbot from "@/components/FloatingChatbot";
import SkipToContent from "@/components/shared/SkipToContent";
import { fetchPublishedCoursesServer } from "@/lib/express-server";

export default async function PublicLayout({ children }) {
  const footerCourses = await fetchPublishedCoursesServer({ limit: 4 }).catch(() => []);

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0 bg-[#E3F2FD] dark:bg-[#081226] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <SkipToContent targetId="main-content" />
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <FloatingChatbot />
      <WhatsAppButton />
      <Footer initialCourses={footerCourses} />
      <BottomNavbar />
    </div>
  );
}
