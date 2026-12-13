/**
 * Pure engine for the CS Capstone: "Build the Software for an Odyssey Field Station" (CS5.9).
 *
 * Handles:
 * 1. Parsing CSV timestamped temperature readings (`minute,temperature_c`)
 * 2. Reference implementation: sorting readings, querying intervals [start, end],
 *    and finding missing minutes in an observation period [start, end].
 * 3. Running & grading a learner's Python solution via pythonRunner.ts.
 * 4. Running a learner-invented adversarial dataset against 4 realistic buggy student
 *    implementations so learners practice designing counterexample test suites.
 */

import { createPythonSession, formatPyValue, pyEqual, type PyValue } from './pythonRunner';

export interface FieldReading {
  minute: number;
  temperature_c: number;
}

export interface IntervalSummary {
  count: number;
  min_c: number | null;
  max_c: number | null;
  avg_c: number | null;
}

export const SAMPLE_FIELD_STATION_CSV = `minute,temperature_c
14,18.6
10,17.2
12,17.9
15,19.1
11,17.5`;

export const STARTER_FIELD_STATION_PYTHON = `def sort_readings(readings):
    # Each reading is [minute, temperature_c]
    # Return a new list ordered from earliest minute to latest minute
    return sorted(readings)

def interval_stats(readings, start_min, end_min):
    # Return [count, min_temp, max_temp, avg_temp] for start_min <= minute <= end_min
    # If no readings fall in the interval, return [0, None, None, None]
    in_range = []
    for row in readings:
        minute = row[0]
        temp = row[1]
        if minute >= start_min and minute <= end_min:
            in_range.append(temp)
    if len(in_range) == 0:
        return [0, None, None, None]
    avg = round(sum(in_range) / len(in_range), 2)
    return [len(in_range), min(in_range), max(in_range), avg]

def find_missing_minutes(readings, start_min, end_min):
    # Return a sorted list of minutes in [start_min, end_min] with no reading
    seen = set()
    for row in readings:
        seen.add(row[0])
    missing = []
    for m in range(start_min, end_min + 1):
        if m not in seen:
            missing.append(m)
    return missing
`;

export function parseFieldStationCsv(csv: string): {
  readings: FieldReading[];
  errors: string[];
} {
  const lines = csv
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const readings: FieldReading[] = [];
  const errors: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i === 0 && line.toLowerCase().startsWith('minute')) continue;
    const parts = line.split(',').map((p) => p.trim());
    if (parts.length !== 2) {
      errors.push(`Line ${i + 1}: expected "minute,temperature_c"`);
      continue;
    }
    const minute = Number(parts[0]);
    const temperature_c = Number(parts[1]);
    if (!Number.isInteger(minute) || Number.isNaN(temperature_c)) {
      errors.push(`Line ${i + 1}: minute must be an integer and temperature_c a number`);
      continue;
    }
    readings.push({ minute, temperature_c });
  }

  return { readings, errors };
}

export function sortReadingsRef(readings: FieldReading[]): FieldReading[] {
  return [...readings].sort((a, b) => a.minute - b.minute || a.temperature_c - b.temperature_c);
}

export function queryIntervalRef(
  readings: FieldReading[],
  startMin: number,
  endMin: number
): IntervalSummary {
  const inRange = readings
    .filter((r) => r.minute >= startMin && r.minute <= endMin)
    .map((r) => r.temperature_c);

  if (inRange.length === 0) {
    return { count: 0, min_c: null, max_c: null, avg_c: null };
  }
  const sum = inRange.reduce((a, b) => a + b, 0);
  return {
    count: inRange.length,
    min_c: Math.min(...inRange),
    max_c: Math.max(...inRange),
    avg_c: Number((sum / inRange.length).toFixed(2)),
  };
}

export function findMissingMinutesRef(
  readings: FieldReading[],
  startMin: number,
  endMin: number
): number[] {
  if (startMin > endMin) return [];
  const seen = new Set(readings.map((r) => r.minute));
  const missing: number[] = [];
  for (let m = startMin; m <= endMin; m++) {
    if (!seen.has(m)) missing.push(m);
  }
  return missing;
}

export interface StationTestCaseResult {
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
  detail: string;
}

export function verifyFieldStationPython(code: string): {
  ok: boolean;
  compileError?: string;
  results: StationTestCaseResult[];
} {
  const { vm, initResult } = createPythonSession(code, { maxSteps: 6000 });
  if (!initResult.ok) {
    return {
      ok: false,
      compileError: `Line ${initResult.error?.lineNumber ?? 1}: ${initResult.error?.message}`,
      results: [],
    };
  }

  const sampleRows: PyValue = [
    [14, 18.6],
    [10, 17.2],
    [12, 17.9],
    [15, 19.1],
    [11, 17.5],
  ];

  const cases: {
    name: string;
    fn: string;
    args: PyValue[];
    expected: PyValue;
    detail: string;
  }[] = [
    {
      name: 'Sort out-of-order station readings',
      fn: 'sort_readings',
      args: [sampleRows],
      expected: [
        [10, 17.2],
        [11, 17.5],
        [12, 17.9],
        [14, 18.6],
        [15, 19.1],
      ],
      detail: 'Readings must be ordered by ascending minute.',
    },
    {
      name: 'Query interval [10, 14] inclusive',
      fn: 'interval_stats',
      args: [sampleRows, 10, 14],
      expected: [4, 17.2, 18.6, 17.8],
      detail: 'Includes boundary minutes 10 and 14 (count=4, min=17.2, max=18.6, avg=17.8).',
    },
    {
      name: 'Empty interval [20, 25] without ZeroDivisionError',
      fn: 'interval_stats',
      args: [sampleRows, 20, 25],
      expected: [0, null, null, null],
      detail: 'Must return [0, None, None, None] when no readings fall in range.',
    },
    {
      name: 'Missing minutes in [10, 15] finds minute 13',
      fn: 'find_missing_minutes',
      args: [sampleRows, 10, 15],
      expected: [13],
      detail: 'Minute 13 is the only gap between 10 and 15.',
    },
    {
      name: 'Missing minutes on empty dataset returns entire period',
      fn: 'find_missing_minutes',
      args: [[], 5, 7],
      expected: [5, 6, 7],
      detail: 'Empty reading list means every minute in [5, 7] is missing.',
    },
    {
      name: 'Negative temperatures & repeated minute handled cleanly',
      fn: 'interval_stats',
      args: [
        [
          [3, -4.5],
          [3, -2.5],
          [4, -1.0],
        ],
        3,
        4,
      ],
      expected: [3, -4.5, -1.0, -2.67],
      detail: 'Works with below-zero readings and duplicate timestamps.',
    },
  ];

  const results: StationTestCaseResult[] = cases.map((tc) => {
    const res = vm.callFunction(tc.fn, tc.args);
    if (!res.ok) {
      return {
        name: tc.name,
        passed: false,
        expected: formatPyValue(tc.expected),
        actual: `Error: ${res.error}`,
        detail: tc.detail,
      };
    }
    const passed = pyEqual(res.value ?? null, tc.expected);
    return {
      name: tc.name,
      passed,
      expected: formatPyValue(tc.expected),
      actual: formatPyValue(res.value ?? null),
      detail: tc.detail,
    };
  });

  return {
    ok: results.every((r) => r.passed),
    results,
  };
}

// ---------- Adversarial Test Suite Evaluator ("Test Someone Else's Solution") ----------

export interface BuggySolutionReport {
  id: string;
  label: string;
  hiddenBug: string;
  caught: boolean;
  divergenceNote: string;
}

/**
 * Runs a learner-invented dataset + observation window [startMin, endMin]
 * against 4 realistic student implementations that each have a classic subtle bug.
 * Returns which bugs the learner's test dataset successfully exposed!
 */
export function evaluateAdversarialDataset(
  readings: FieldReading[],
  startMin: number,
  endMin: number
): BuggySolutionReport[] {
  const refSorted = sortReadingsRef(readings);
  const refStats = queryIntervalRef(readings, startMin, endMin);
  const refMissing = findMissingMinutesRef(readings, startMin, endMin);

  // Buggy 1: Assumes readings are already sorted (skips sorting; uses first/last row)
  const isAlreadySorted = readings.every((r, idx) => idx === 0 || readings[idx - 1].minute <= r.minute);
  const caughtUnsorted = !isAlreadySorted;

  // Buggy 2: Off-by-one exclusive end boundary (uses `m < endMin` instead of `m <= endMin`)
  const buggyEndStats = queryIntervalRef(readings, startMin, endMin - 1);
  const buggyEndMissing = findMissingMinutesRef(readings, startMin, endMin - 1);
  const caughtBoundary =
    buggyEndStats.count !== refStats.count ||
    buggyEndMissing.length !== refMissing.length ||
    buggyEndMissing.some((m, i) => m !== refMissing[i]);

  // Buggy 3: Crashes with ZeroDivisionError on empty interval (doesn't guard count == 0)
  const caughtEmpty = refStats.count === 0;

  // Buggy 4: Initializes max_temp = 0 (fails if all temperatures in range are negative)
  // OR assumes unique minutes when computing missing count via (end - start + 1) - count
  const allNegativeInRange =
    refStats.count > 0 && refStats.max_c !== null && refStats.max_c < 0;
  const hasDuplicateInRange = (() => {
    const seen = new Set<number>();
    for (const r of readings) {
      if (r.minute >= startMin && r.minute <= endMin) {
        if (seen.has(r.minute)) return true;
        seen.add(r.minute);
      }
    }
    return false;
  })();
  const caughtEdgeValues = allNegativeInRange || hasDuplicateInRange;

  return [
    {
      id: 'bug-assumes-sorted',
      label: 'Solution A (Skips Sorting)',
      hiddenBug: 'Assumes incoming CSV rows are already in ascending minute order.',
      caught: caughtUnsorted,
      divergenceNote: caughtUnsorted
        ? `Caught! Your input order (${readings.map((r) => r.minute).join(', ')}) differs from sorted order (${refSorted.map((r) => r.minute).join(', ')}).`
        : 'Passed unnoticed — try putting at least two timestamps out of order.',
    },
    {
      id: 'bug-exclusive-end',
      label: 'Solution B (Off-by-One End Boundary)',
      hiddenBug: 'Uses range(start, end) and minute < end instead of including end_min.',
      caught: caughtBoundary,
      divergenceNote: caughtBoundary
        ? `Caught! Excluding minute ${endMin} changed the interval count or missing-minutes list.`
        : `Passed unnoticed — place a reading or gap right at end minute ${endMin}.`,
    },
    {
      id: 'bug-empty-crash',
      label: 'Solution C (No Empty-Interval Guard)',
      hiddenBug: 'Divides sum(temps) / len(temps) even when 0 readings match the window.',
      caught: caughtEmpty,
      divergenceNote: caughtEmpty
        ? `Caught! Interval [${startMin}, ${endMin}] has 0 readings, triggering ZeroDivisionError.`
        : 'Passed unnoticed — test a window with zero matching readings or an empty dataset.',
    },
    {
      id: 'bug-duplicates-or-negatives',
      label: 'Solution D (Duplicates / Below-Zero Assumption)',
      hiddenBug: 'Initializes max_temp = 0 or assumes every minute appears at most once.',
      caught: caughtEdgeValues,
      divergenceNote: caughtEdgeValues
        ? allNegativeInRange
          ? `Caught! Every temperature in [${startMin}, ${endMin}] is negative (max ${refStats.max_c}°C), exposing max_temp = 0.`
          : 'Caught! Duplicate minute timestamps in the window broke the unique-minute assumption.'
        : 'Passed unnoticed — include a duplicate minute or test an all-negative temperature interval.',
    },
  ];
}
