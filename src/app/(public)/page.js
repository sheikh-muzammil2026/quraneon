import { Suspense } from "react";
import HomePage from "@/components/public/home/homePage";
import CoursesSection from "@/components/public/home/featuredSection";
import CoursesLoadingSkeleton from "@/components/public/courses/CoursesLoadingSkeleton";
import {
  fetchPublishedCoursesWithMetaServer,
  fetchGalleryServer,
  fetchPublicFacultyServer,
  fetchEbooksServer,
  fetchTestimonialsServer,
} from "@/lib/express-server";

export const dynamic = "force-dynamic";

async function LiveHomeCoursesSection() {
  const { courses, error } = await fetchPublishedCoursesWithMetaServer({ limit: 12 });
  return <CoursesSection courses={courses} fetchError={error} />;
}

export default async function Page() {
  const [initialGallery, initialFaculty, initialEbooks, initialReviews] = await Promise.all([
    fetchGalleryServer(),
    fetchPublicFacultyServer(),
    fetchEbooksServer(),
    fetchTestimonialsServer({ visibleOnly: true }),
  ]);

  return (
    <HomePage
      initialGallery={initialGallery}
      initialFaculty={initialFaculty}
      initialEbooks={initialEbooks}
      initialReviews={initialReviews}
      coursesSection={
        <Suspense
          key="home-courses-suspense"
          fallback={<CoursesLoadingSkeleton variant="home" />}
        >
          <LiveHomeCoursesSection />
        </Suspense>
      }
    />
  );
}
