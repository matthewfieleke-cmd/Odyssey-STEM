import { useCallback, useEffect, useState } from 'react';
import type { SubjectId } from '../types/curriculum';
import { isValidSubjectId } from '../engine/progress';

export type AppRoute =
  | { view: 'home' }
  | { view: 'subject'; subjectId: SubjectId }
  | { view: 'subtopic'; subjectId: SubjectId; subtopicId: string }
  | { view: 'lesson'; lessonId: string };

export function parseHashRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { view: 'home' };

  const [pathPart, queryPart] = cleaned.split('?');
  const parts = pathPart.split('/').filter(Boolean);

  // Redirect any legacy #/connections bookmarks seamlessly into the Great Hall world
  if (parts[0] === 'connections') {
    if (parts[1] && isValidSubjectId(parts[1])) {
      if (parts[2]) {
        return {
          view: 'subtopic',
          subjectId: parts[1],
          subtopicId: decodeURIComponent(parts[2]),
        };
      }
      return { view: 'subject', subjectId: parts[1] };
    }
    if (queryPart) {
      const params = new URLSearchParams(queryPart);
      const qSubj = params.get('subject');
      const qSubtopic = params.get('subtopic');
      if (qSubj && isValidSubjectId(qSubj)) {
        return qSubtopic
          ? { view: 'subtopic', subjectId: qSubj, subtopicId: qSubtopic }
          : { view: 'subject', subjectId: qSubj };
      }
    }
    return { view: 'home' };
  }

  if (parts[0] === 'subject' && parts[1] && isValidSubjectId(parts[1])) {
    if (parts[2]) {
      return {
        view: 'subtopic',
        subjectId: parts[1],
        subtopicId: decodeURIComponent(parts[2]),
      };
    }
    return { view: 'subject', subjectId: parts[1] };
  }
  if (parts[0] === 'lesson' && parts[1]) {
    return { view: 'lesson', lessonId: decodeURIComponent(parts[1]) };
  }
  return { view: 'home' };
}

export function routeToHash(route: AppRoute): string {
  switch (route.view) {
    case 'home':
      return '#/';
    case 'subject':
      return `#/subject/${route.subjectId}`;
    case 'subtopic':
      return `#/subject/${route.subjectId}/${encodeURIComponent(route.subtopicId)}`;
    case 'lesson':
      return `#/lesson/${encodeURIComponent(route.lessonId)}`;
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { view: 'home' }
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(next);
    }
  }, []);

  return { route, navigate };
}
