import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_FIELD_STATION_CSV,
  STARTER_FIELD_STATION_PYTHON,
  evaluateAdversarialDataset,
  findMissingMinutesRef,
  parseFieldStationCsv,
  queryIntervalRef,
  sortReadingsRef,
  verifyFieldStationPython,
} from './csFieldStation';

test('parseFieldStationCsv parses sample readings and flags malformed lines', () => {
  const parsed = parseFieldStationCsv(SAMPLE_FIELD_STATION_CSV);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.readings.length, 5);

  const sorted = sortReadingsRef(parsed.readings);
  assert.deepEqual(
    sorted.map((r) => r.minute),
    [10, 11, 12, 14, 15]
  );

  const stats = queryIntervalRef(parsed.readings, 10, 14);
  assert.equal(stats.count, 4);
  assert.equal(stats.min_c, 17.2);
  assert.equal(stats.max_c, 18.6);
  assert.equal(stats.avg_c, 17.8);

  const missing = findMissingMinutesRef(parsed.readings, 10, 15);
  assert.deepEqual(missing, [13]);

  const bad = parseFieldStationCsv('minute,temperature_c\n10,17.2\nbadrow\n12,abc');
  assert.equal(bad.readings.length, 1);
  assert.equal(bad.errors.length, 2);
});

test('verifyFieldStationPython passes all 6 checks on starter reference and catches buggy draft', () => {
  const clean = verifyFieldStationPython(STARTER_FIELD_STATION_PYTHON);
  assert.equal(clean.compileError, undefined);
  assert.equal(clean.ok, true);
  assert.equal(clean.results.length, 6);
  assert.ok(clean.results.every((r) => r.passed));

  const buggyCode = `
def sort_readings(readings):
    return readings

def interval_stats(readings, start_min, end_min):
    in_range = []
    for row in readings:
        if row[0] >= start_min and row[0] < end_min:
            in_range.append(row[1])
    avg = round(sum(in_range) / len(in_range), 2)
    return [len(in_range), min(in_range), max(in_range), avg]

def find_missing_minutes(readings, start_min, end_min):
    seen = set()
    for row in readings:
        seen.add(row[0])
    missing = []
    for m in range(start_min, end_min):
        if m not in seen:
            missing.append(m)
    return missing
`;
  const buggy = verifyFieldStationPython(buggyCode);
  assert.equal(buggy.ok, false);
  const passedCount = buggy.results.filter((r) => r.passed).length;
  assert.ok(passedCount < 6, 'Buggy draft must fail edge-case tests');
});

test('evaluateAdversarialDataset exposes all 4 buggy student solutions across targeted datasets', () => {
  // Dataset 1: unsorted + reading at end boundary + all-negative & duplicate minutes -> catches A, B, D
  const ds1 = [
    { minute: 15, temperature_c: -2.0 },
    { minute: 10, temperature_c: -5.5 },
    { minute: 10, temperature_c: -4.5 },
  ];
  const report1 = evaluateAdversarialDataset(ds1, 10, 15);
  assert.equal(report1.find((r) => r.id === 'bug-assumes-sorted')?.caught, true);
  assert.equal(report1.find((r) => r.id === 'bug-exclusive-end')?.caught, true);
  assert.equal(report1.find((r) => r.id === 'bug-duplicates-or-negatives')?.caught, true);
  assert.equal(report1.find((r) => r.id === 'bug-empty-crash')?.caught, false);

  // Dataset 2: empty interval -> catches C (and B if end boundary missing)
  const report2 = evaluateAdversarialDataset(ds1, 20, 25);
  assert.equal(report2.find((r) => r.id === 'bug-empty-crash')?.caught, true);
});
