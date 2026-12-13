import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  CE_COURSE_BY_ID,
  CE_COURSE_LESSONS,
  CE_COURSE_MODULES,
} from '../data/ceCourse';
import { CourseAtlasView } from './CourseAtlasView';

interface CeCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const CeCourseMapView: React.FC<CeCourseMapViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  const nextCourseLesson = useMemo(
    () =>
      CE_COURSE_LESSONS.find((l) => !progress.lessons[l.id]?.completed) ??
      CE_COURSE_LESSONS[0],
    [progress.lessons]
  );

  const modelLesson = CE_COURSE_BY_ID['ce-c-3-5'];
  const capstoneLesson = CE_COURSE_BY_ID['ce-c-6-7'];

  return (
    <CourseAtlasView
      subject={subject}
      progress={progress}
      teacherMode={teacherMode}
      onToggleTeacherMode={onToggleTeacherMode}
      onBack={onBack}
      onOpenLesson={onOpenLesson}
      testId="ce-course-map"
      courseKicker={`Virtual Hardware Workbench · 6 Modules · ${CE_COURSE_LESSONS.length} Interactive Lessons`}
      courseTitle="Computer Engineering: From Voltage to Running Code"
      courseDescription="Build, probe, and clock digital hardware on a virtual bench—no physical kit needed. Start with Ohm’s Law and MOSFET switches, identify mystery logic gates, trace binary carries and overflow, latch memory with clocks, micro-step an 8-bit CPU, and wire an Odyssey Field Station."
      modules={CE_COURSE_MODULES}
      allLessons={CE_COURSE_LESSONS}
      lessonsById={CE_COURSE_BY_ID}
      nextLesson={nextCourseLesson}
      entryNote="Entry stop · No physical kit or electronics background needed"
      prereqPrefix="Prior idea used"
      actionLabel="Workbench action"
      outcomeLabel="You can explain"
      startLessonCta="Open Bench"
      searchPlaceholder="Search MOSFET, NAND, adder, flip-flop, CPU..."
      specToggleLabel="Show Workbench Specs"
      modelMilestone={
        modelLesson
          ? {
              lesson: modelLesson,
              kicker: `Model Lesson · ${modelLesson.courseCode}`,
              description:
                'Enter 11₂ + 01₂ on a 2-bit adder and watch it display 00, uncover the hidden Carry-Out lamp, trace the carry ripple, and design a 0..20 binary counter.',
              ctaLabel: 'Open Model Lesson (CE3.5)',
              reviewLabel: 'Review Model Lesson',
              testId: 'launch-ce-model-lesson',
            }
          : undefined
      }
      capstoneMilestone={
        capstoneLesson
          ? {
              lesson: capstoneLesson,
              kicker: `Course Capstone · ${capstoneLesson.courseCode}`,
              description:
                'Wire a Sensor+ADC, 1-Min Sampler, 8-slot RAM Logger, and Threshold LED, trace a heat spike from volts to RAM, and solve the fixed-memory sampling tradeoff.',
              ctaLabel: 'Open Hardware Capstone (CE6.7)',
              reviewLabel: 'Review Capstone Project',
              testId: 'launch-ce-capstone',
            }
          : undefined
      }
    />
  );
};
