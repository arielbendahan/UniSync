import { Suspense } from "react";
import CourseEditor from "../course-editor";

async function EditCourse({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CourseEditor courseId={id} />;
}

export default function EditCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<main className="workflow-loading">Loading course…</main>}>
      <EditCourse params={params} />
    </Suspense>
  );
}
