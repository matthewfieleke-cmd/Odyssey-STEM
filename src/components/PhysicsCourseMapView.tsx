import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  PHYSICS_COURSE_BY_ID,
  PHYSICS_COURSE_LESSONS,
  PHYSICS_COURSE_MODULES,
} from '../data/physicsCourse';
import { CourseAtlasView } from './CourseAtlasView';

interface PhysicsCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const PhysicsCourseMapView: React.FC<PhysicsCourseMapViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  const nextCourseLesson = useMemo(
    () =>
      PHYSICS_COURSE_LESSONS.find((l) => !progress.lessons[l.id]?.completed) ??
      PHYSICS_COURSE_LESSONS[0],
    [progress.lessons]
  );

  const modelLesson = PHYSICS_COURSE_BY_ID['phys-c-2-4'];
  const capstoneLesson = PHYSICS_COURSE_BY_ID['phys-c-6-8'];

  return (
    <CourseAtlasView
      subject={subject}
      progress={progress}
      teacherMode={teacherMode}
      onToggleTeacherMode={onToggleTeacherMode}
      onBack={onBack}
      onOpenLesson={onOpenLesson}
      testId="physics-course-map"
      courseKicker={`Self-Paced Discovery Lab · 6 Modules · ${PHYSICS_COURSE_LESSONS.length} Interactive Experiments`}
      courseTitle="Physics: Predict, Experiment & Explain the Physical World"
      courseDescription="Take charge of every experiment. Predict motion graphs, force arrows, and waterlines first, inspect synchronized simulations and equations, test simplifying assumptions like friction and saltwater density, and decode starlight spectra."
      modules={PHYSICS_COURSE_MODULES}
      allLessons={PHYSICS_COURSE_LESSONS}
      lessonsById={PHYSICS_COURSE_BY_ID}
      nextLesson={nextCourseLesson}
      entryNote="Entry stop · Only basic arithmetic required"
      prereqPrefix="Prior tool used"
      actionLabel="Experiment action"
      outcomeLabel="Success criterion"
      startLessonCta="Open Lab"
      searchPlaceholder="Search friction, cart, buoyancy, spectra, Snell..."
      specToggleLabel="Show Lab Specs"
      modelMilestone={
        modelLesson
          ? {
              lesson: modelLesson,
              kicker: `Model Lesson · ${modelLesson.courseCode}`,
              description:
                'Watch a 2 kg cart moving right under a constant 2 N leftward pull, pause at t = 3.0 s (v = 0), test adding friction, and solve an early-release transfer challenge.',
              ctaLabel: `Open Model Lesson (${modelLesson.courseCode})`,
              reviewLabel: 'Review Model Lesson',
              testId: 'launch-phys-model-lesson',
            }
          : undefined
      }
      capstoneMilestone={
        capstoneLesson
          ? {
              lesson: capstoneLesson,
              kicker: `Course Capstone · ${capstoneLesson.courseCode}`,
              description:
                'Size a floating Odyssey Field Station hull for safe freeboard in freshwater vs. seawater, predict the waterline before launching, and prove the Equal-Mass Dual-Hull Paradox.',
              ctaLabel: 'Open Buoyancy Capstone (P6.8)',
              reviewLabel: 'Review Capstone Project',
              testId: 'launch-phys-capstone',
            }
          : undefined
      }
    />
  );
};
