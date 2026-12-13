import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  MATH_COURSE_BY_ID,
  MATH_COURSE_LESSONS,
  MATH_COURSE_MODULES,
  getNextMathCourseLesson,
} from '../data/mathCourse';
import { CourseAtlasView } from './CourseAtlasView';

interface MathCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const MathCourseMapView: React.FC<MathCourseMapViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  const nextCourseLesson = useMemo(
    () => getNextMathCourseLesson(progress.lessons),
    [progress.lessons]
  );

  return (
    <CourseAtlasView
      subject={subject}
      progress={progress}
      teacherMode={teacherMode}
      onToggleTeacherMode={onToggleTeacherMode}
      onBack={onBack}
      onOpenLesson={onOpenLesson}
      testId="math-course-map"
      courseKicker={`Self-Paced Course · ${MATH_COURSE_MODULES.length} Modules · ${MATH_COURSE_LESSONS.length} Interactive Lessons`}
      courseTitle="Mathematics: Number Sense to Calculus, Bayes & Linear Algebra"
      courseDescription="A clear, connected 8-module climb from Junior High number sense and algebra through functions, exponentials, trigonometry, 1st-year university calculus, probability, and matrix transformations."
      modules={MATH_COURSE_MODULES}
      allLessons={MATH_COURSE_LESSONS}
      lessonsById={MATH_COURSE_BY_ID}
      nextLesson={nextCourseLesson}
      entryNote="Entry stop · No prerequisites"
      prereqPrefix="Builds on"
      actionLabel="Interactive model"
      outcomeLabel="By the end"
      startLessonCta="Start"
      searchPlaceholder="Search fractions, quadratics, radians, derivatives, Bayes, matrices..."
      specToggleLabel="Show Lesson Details"
    />
  );
};
