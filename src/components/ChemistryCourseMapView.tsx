import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  CHEMISTRY_COURSE_BY_ID,
  CHEMISTRY_COURSE_LESSONS,
  CHEMISTRY_COURSE_MODULES,
} from '../data/chemistryCourse';
import { CourseAtlasView } from './CourseAtlasView';

interface ChemistryCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const ChemistryCourseMapView: React.FC<ChemistryCourseMapViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  const nextCourseLesson = useMemo(
    () =>
      CHEMISTRY_COURSE_LESSONS.find((l) => !progress.lessons[l.id]?.completed) ??
      CHEMISTRY_COURSE_LESSONS[0],
    [progress.lessons]
  );

  const modelLesson = CHEMISTRY_COURSE_BY_ID['chem-c-6-4'];
  const capstoneLesson = CHEMISTRY_COURSE_BY_ID['chem-c-6-8'];

  return (
    <CourseAtlasView
      subject={subject}
      progress={progress}
      teacherMode={teacherMode}
      onToggleTeacherMode={onToggleTeacherMode}
      onBack={onBack}
      onOpenLesson={onOpenLesson}
      testId="chemistry-course-map"
      courseKicker={`Virtual Chemistry Lab · 6 Modules · ${CHEMISTRY_COURSE_LESSONS.length} Interactive Labs`}
      courseTitle="Chemistry: Observe, Zoom Into Particles & Speak in Symbols"
      courseDescription="Answer three connected questions in every virtual experiment: What can I observe? What are the particles doing? How do I express it with chemical symbols and measurements? Solve chemical mysteries from mixtures and unknown solids to dynamic crystals and lake-water calibration."
      modules={CHEMISTRY_COURSE_MODULES}
      allLessons={CHEMISTRY_COURSE_LESSONS}
      lessonsById={CHEMISTRY_COURSE_BY_ID}
      nextLesson={nextCourseLesson}
      entryNote="Entry stop · Beginner-friendly (no prior chemistry required)"
      prereqPrefix="Builds on"
      actionLabel="Experiment action"
      outcomeLabel="You can explain"
      startLessonCta="Open Lab"
      searchPlaceholder="Search density, bonding, moles, equilibrium, pH..."
      specToggleLabel="Show Lab Specs"
      modelMilestone={
        modelLesson
          ? {
              lesson: modelLesson,
              kicker: `Model Lesson · ${modelLesson.courseCode}`,
              description:
                'Track individual ions leaving and rejoining a saturated NaCl crystal at 25 °C, graph balanced dissolving and crystallizing counts, and lock in 3 predictions before adding water.',
              ctaLabel: 'Open Model Lesson (C6.4)',
              reviewLabel: 'Review Model Lesson',
              testId: 'launch-chem-model-lesson',
            }
          : undefined
      }
      capstoneMilestone={
        capstoneLesson
          ? {
              lesson: capstoneLesson,
              kicker: `Course Capstone · ${capstoneLesson.courseCode}`,
              description:
                'Prepare NaCl calibration standards, estimate an unknown Odyssey Lake Station water sample from its conductivity, and discover what breaks when road-salt CaCl₂ matches the same reading.',
              ctaLabel: 'Open Lake Calibration Capstone (C6.8)',
              reviewLabel: 'Review Capstone Project',
              testId: 'launch-chem-capstone',
            }
          : undefined
      }
    />
  );
};
