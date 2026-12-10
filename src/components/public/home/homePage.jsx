"use client";

import HeroSection from "@/components/public/home/hero";
import CoursesSection from "@/components/public/home/featuredSection";
import FacultySection from "@/components/public/home/FacultySection";
import EbooksSection from "@/components/public/home/ebooksSection";
import InstitutionalTeaser from "@/components/public/home/InstitutionalTeaser";
import GallerySection from "@/components/public/home/GallerySection";
import ReviewsSection from "@/components/public/home/ReviewsSection";
import SadaqahBanner from "@/components/public/home/sadaqahBanner";
import FaqSection from "@/components/public/home/faqSection";

export default function HomePage({
  courses = [],
  fetchError = null,
  coursesSection = null,
  initialFaculty = [],
  initialGallery = [],
  initialEbooks = [],
  initialReviews = [],
}) {
  return (
    <div className="min-h-screen bg-[#E3F2FD] dark:bg-[#081226]">
      <HeroSection />
      {/* <StatsSection /> */}
      <div className="contents">
        {coursesSection || <CoursesSection courses={courses} fetchError={fetchError} />}
      </div>
      {/* Esteemed Faculty / Teachers Section */}
      <FacultySection initialFaculty={initialFaculty} />
      <EbooksSection initialEbooks={initialEbooks} />
      {/* Institutional Strengths Teaser & Cross-Links */}
      <InstitutionalTeaser />
      {/* Dynamic Admin-Managed Photo & Video Gallery */}
      <GallerySection initialGallery={initialGallery} />
      {/* Dynamic Admin-Managed Reviews / Testimonials */}
      <ReviewsSection initialReviews={initialReviews} />
      <SadaqahBanner />
      {/* FAQ Relocated to the bottom of Home page, above Footer */}
      <FaqSection />
    </div>
  );
}
