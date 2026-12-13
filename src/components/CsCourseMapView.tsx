import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  CS_COURSE_BY_ID,
  CS_COURSE_LESSONS,
  CS_COURSE_MODULES,
  getNextCsCourseLesson,
} from '../data/csCourse';
import { CourseAtlasView } from './CourseAtlasView';

interface CsCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const CsCourseMapView: React.FC<CsCourseMapViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  const nextCourseLesson = useMemo(
    () => getNextCsCourseLesson(progress.lessons),
    [progress.lessons]
  );

  const modelLesson = CS_COURSE_BY_ID['cs-c-4-2'];
  const capstoneLesson = CS_COURSE_BY_ID['cs-c-5-9'];

  return (
    <CourseAtlasView
      subject={subject}
      progress={progress}
      teacherMode={teacherMode}
      onToggleTeacherMode={onToggleTeacherMode}
      onBack={onBack}
      onOpenLesson={onOpenLesson}
      testId="cs-course-map"
      courseKicker={`Self-Paced Course · 5 Modules · ${CS_COURSE_LESSONS.length} Interactive Lessons · Beginner Python`}
      courseTitle="Computer Science: From First Steps to Working Software"
      courseDescription="Start with zero coding background. Command a literal-minded robot, pause live Python programs to predict the next line, choose data structures for real problems, measure algorithmic growth, and finish by stress-testing software for an Odyssey Field Station."
      modules={CS_COURSE_MODULES}
      allLessons={CS_COURSE_LESSONS}
      lessonsById={CS_COURSE_BY_ID}
      nextLesson={nextCourseLesson}
      entryNote="Entry stop · No prior coding experience needed"
      prereqPrefix="Builds on"
      actionLabel="Build & trace"
      outcomeLabel="You can explain"
      startLessonCta="Open Lab"
      searchPlaceholder="Search Python, loops, binary search, graphs..."
      specToggleLabel="Show Lesson Details"
      modelMilestone={
        modelLesson
          ? {
              lesson: modelLesson,
              kicker: `Model Lesson · ${modelLesson.courseCode}`,
              description:
                'Play 31 face-down Big History event cards, trace binary search side-by-side with Python, and shuffle the deck to see the exact step where logic breaks.',
              ctaLabel: 'Open Model Lesson (CS4.2)',
              reviewLabel: 'Review Model Lesson',
              testId: 'launch-cs-model-lesson',
            }
          : undefined
      }
      capstoneMilestone={
        capstoneLesson
          ? {
              lesson: capstoneLesson,
              kicker: `Course Capstone · ${capstoneLesson.courseCode}`,
              description:
                'Design, trace, and test the Odyssey Field Station sensor pipeline against adversarial edge cases.',
              ctaLabel: 'Open Software Capstone (CS5.9)',
              reviewLabel: 'Review Capstone Project',
              testId: 'launch-cs-capstone',
            }
          : undefined
      }
    />
  );
};
