import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  EE_COURSE_BY_ID,
  EE_COURSE_LESSONS,
  EE_COURSE_MODULES,
} from '../data/eeCourse';
import { CourseAtlasView } from './CourseAtlasView';

interface EeCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const EeCourseMapView: React.FC<EeCourseMapViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  const nextCourseLesson = useMemo(
    () =>
      EE_COURSE_LESSONS.find((l) => !progress.lessons[l.id]?.completed) ??
      EE_COURSE_LESSONS[0],
    [progress.lessons]
  );

  const modelLesson = EE_COURSE_BY_ID['ee-c-2-6'];
  const capstoneLesson = EE_COURSE_BY_ID['ee-c-6-8'];

  return (
    <CourseAtlasView
      subject={subject}
      progress={progress}
      teacherMode={teacherMode}
      onToggleTeacherMode={onToggleTeacherMode}
      onBack={onBack}
      onOpenLesson={onOpenLesson}
      testId="ee-course-map"
      courseKicker={`Virtual Electronics Workbench · 6 Modules · ${EE_COURSE_LESSONS.length} Interactive Labs`}
      courseTitle="Electrical Engineering: Probe, Predict & Meet the Spec"
      courseDescription="Connect virtual circuits, place multimeter and oscilloscope probes, predict readings before revealing them, and investigate surprises. Follow energy and signals from single resistors and loaded voltage dividers through RC filters, op-amps, motors, and the Odyssey Lake Station readout."
      modules={EE_COURSE_MODULES}
      allLessons={EE_COURSE_LESSONS}
      lessonsById={EE_COURSE_BY_ID}
      nextLesson={nextCourseLesson}
      entryNote="Entry stop · Beginner-friendly (no physical lab equipment required)"
      prereqPrefix="Builds on"
      actionLabel="Build & measure"
      outcomeLabel="Explain & decide"
      startLessonCta="Open Bench"
      searchPlaceholder="Search divider, RC, filter, op-amp, ADC..."
      specToggleLabel="Show Bench Specs"
      modelMilestone={
        modelLesson
          ? {
              lesson: modelLesson,
              kicker: `Model Lesson · ${modelLesson.courseCode}`,
              description:
                'Measure a 6 V, 1 kΩ / 1 kΩ divider unloaded at 3.00 V, connect a 1 kΩ load to discover why it falls to 2.00 V, probe all three resistor currents, and choose stiffer resistors within 5% of 3 V.',
              ctaLabel: 'Open Model Lesson (E2.6)',
              reviewLabel: 'Review Model Lesson',
              testId: 'launch-ee-model-lesson',
            }
          : undefined
      }
      capstoneMilestone={
        capstoneLesson
          ? {
              lesson: capstoneLesson,
              kicker: `Course Capstone · ${capstoneLesson.courseCode}`,
              description:
                'Condition and sample the Odyssey Lake Station conductivity probe to reject a +1.50 V noise glitch, meet the 1.50 s step deadline, hit ≤ 0.050 mS/cm ADC resolution, and stay under 15.0 mW.',
              ctaLabel: 'Open Lake Readout Capstone (E6.8)',
              reviewLabel: 'Review Capstone Project',
              testId: 'launch-ee-capstone',
            }
          : undefined
      }
    />
  );
};
