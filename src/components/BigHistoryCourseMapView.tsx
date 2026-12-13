import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  BIGHISTORY_COURSE_BY_ID,
  BIGHISTORY_COURSE_LESSONS,
  BIGHISTORY_COURSE_MODULES,
} from '../data/bigHistoryCourse';
import { CourseAtlasView } from './CourseAtlasView';

interface BigHistoryCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const BigHistoryCourseMapView: React.FC<BigHistoryCourseMapViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  const nextCourseLesson = useMemo(
    () =>
      BIGHISTORY_COURSE_LESSONS.find((l) => !progress.lessons[l.id]?.completed) ??
      BIGHISTORY_COURSE_LESSONS[0],
    [progress.lessons]
  );

  const modelLesson = BIGHISTORY_COURSE_BY_ID['bh-c-3-2'];
  const capstoneLesson = BIGHISTORY_COURSE_BY_ID['bh-c-8-5'];

  return (
    <CourseAtlasView
      subject={subject}
      progress={progress}
      teacherMode={teacherMode}
      onToggleTeacherMode={onToggleTeacherMode}
      onBack={onBack}
      onOpenLesson={onOpenLesson}
      testId="bighistory-course-map"
      courseKicker={`Evidence Across Scales · 8 Units · ${BIGHISTORY_COURSE_LESSONS.length} Investigative Lessons`}
      courseTitle="How Did the World I Woke Up In Come to Exist—and How Could Anyone Know?"
      courseDescription="Investigate starlight, meteorites, fossil stone steps, banded iron, human migrations, regional agriculture, ancient cities, trade networks, and Earth systems. Inspect evidence before reading explanations, zoom cleanly from 13.8 billion years down to a human lifetime, and scrutinize primary sources in every lesson."
      modules={BIGHISTORY_COURSE_MODULES}
      allLessons={BIGHISTORY_COURSE_LESSONS}
      lessonsById={BIGHISTORY_COURSE_BY_ID}
      nextLesson={nextCourseLesson}
      entryNote="Entry stop · Built for curious beginners (zero prior specialist background required)"
      prereqPrefix="Builds on"
      actionLabel="Investigate evidence"
      outcomeLabel="What you can explain"
      startLessonCta="Investigate"
      searchPlaceholder="Search starlight, steps, bedrock, iron, migration, bread, Uruk, CO₂..."
      specToggleLabel="Show Evidence Guide"
      modelMilestone={
        modelLesson
          ? {
              lesson: modelLesson,
              kicker: `Model Lesson · ${modelLesson.courseCode}`,
              description:
                'Examine crinoids, ribbed shells, and sawn tool marks on Atlanta’s Georgia State Capitol steps—then request bedrock maps and 1884–1889 Bedford quarry ledgers to untangle two nested histories.',
              ctaLabel: 'Open Model Lesson (BH3.2)',
              reviewLabel: 'Review Model Lesson',
              testId: 'launch-bh-model-lesson',
            }
          : undefined
      }
      capstoneMilestone={
        capstoneLesson
          ? {
              lesson: capstoneLesson,
              kicker: `Course Capstone · ${capstoneLesson.courseCode}`,
              description:
                'Choose one everyday object—sourdough bread, a limestone step, a mug of tap water, or smartphone copper—build an evidence-backed history across 3 timescales, and declare one honest link you still cannot prove.',
              ctaLabel: 'Open Everyday Object Capstone (BH8.5)',
              reviewLabel: 'Review Capstone Project',
              testId: 'launch-bh-capstone',
            }
          : undefined
      }
    />
  );
};
