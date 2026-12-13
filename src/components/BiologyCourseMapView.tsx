import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  BIOLOGY_COURSE_BY_ID,
  BIOLOGY_COURSE_LESSONS,
  BIOLOGY_COURSE_MODULES,
} from '../data/biologyCourse';
import { CourseAtlasView } from './CourseAtlasView';

interface BiologyCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const BiologyCourseMapView: React.FC<BiologyCourseMapViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  const nextCourseLesson = useMemo(
    () =>
      BIOLOGY_COURSE_LESSONS.find((l) => !progress.lessons[l.id]?.completed) ??
      BIOLOGY_COURSE_LESSONS[0],
    [progress.lessons]
  );

  const modelLesson = BIOLOGY_COURSE_BY_ID['bio-c-2-2'];
  const capstoneLesson = BIOLOGY_COURSE_BY_ID['bio-c-8-5'];

  return (
    <CourseAtlasView
      subject={subject}
      progress={progress}
      teacherMode={teacherMode}
      onToggleTeacherMode={onToggleTeacherMode}
      onBack={onBack}
      onOpenLesson={onOpenLesson}
      testId="biology-course-map"
      courseKicker={`Living Puzzles Across Scales · 8 Units · ${BIOLOGY_COURSE_LESSONS.length} Investigative Lessons`}
      courseTitle="Make the Living World More Legible—and More Surprising."
      courseDescription="Inspect micrographs and living specimens across plants, animals, fungi, and microbes. Revisit five familiar organisms—sugar maple, common bean, yeast, American robin, and turkey-tail bracket fungus—to predict outcomes, analyze replicate variation, weigh competing hypotheses, and ask sharper biological questions."
      modules={BIOLOGY_COURSE_MODULES}
      allLessons={BIOLOGY_COURSE_LESSONS}
      lessonsById={BIOLOGY_COURSE_BY_ID}
      nextLesson={nextCourseLesson}
      entryNote="Entry stop · Built for curious beginners (no lab equipment or prior biology required)"
      prereqPrefix="Builds on"
      actionLabel="Investigate specimen"
      outcomeLabel="What you can explain"
      startLessonCta="Investigate"
      searchPlaceholder="Search cells, osmosis, wooden spoon, bean, fence, DNA, finch, robins, fungus..."
      specToggleLabel="Show Investigation Guide"
      modelMilestone={
        modelLesson
          ? {
              lesson: modelLesson,
              kicker: `Model Lesson · ${modelLesson.courseCode}`,
              description:
                'Zoom from a maple wooden spoon down to cellulose fibers, weigh saplings against dry soil, trace ¹³CO₂ isotopes into new wood, and follow bracket fungi returning carbon to the air.',
              ctaLabel: 'Open Model Lesson (B2.2)',
              reviewLabel: 'Review Model Lesson',
              testId: 'launch-bio-model-lesson',
            }
          : undefined
      }
      capstoneMilestone={
        capstoneLesson
          ? {
              lesson: capstoneLesson,
              kicker: `Course Capstone · ${capstoneLesson.courseCode}`,
              description:
                'Choose one familiar organism—sugar maple, common bean, American robin, or bracket fungus—verify observations across 3 biological scales, and formulate an unanswered question of your own.',
              ctaLabel: 'Open Field Notebook Capstone (B8.5)',
              reviewLabel: 'Review Field Notebook Capstone',
              testId: 'launch-bio-capstone',
            }
          : undefined
      }
    />
  );
};
