import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPythonSession,
  formatPyValue,
  pyEqual,
  pyTruthy,
  runPython,
} from './pythonRunner';

test('pythonRunner evaluates arithmetic, floor division, modulo, and negative literals', () => {
  const res = runPython(`
a = 17 // 5
b = 17 % 5
c = -4.5 + 2.0
d = 2 ** 5
`);
  assert.equal(res.ok, true, res.error?.message);
  assert.equal(res.finalLocals.a, 3);
  assert.equal(res.finalLocals.b, 2);
  assert.equal(res.finalLocals.c, -2.5);
  assert.equal(res.finalLocals.d, 32);
});

test('pythonRunner supports lists, sets, dicts, slicing, and methods', () => {
  const res = runPython(`
nums = [3, 1, 4, 1, 5]
nums.append(9)
first_three = nums[0:3]
last_val = nums[-1]
unique = set()
for x in nums:
    unique.add(x)
counts = {}
for x in nums:
    counts[x] = counts.get(x, 0) + 1
has_five = 5 in unique
not_ten = 10 not in unique
`);
  assert.equal(res.ok, true, res.error?.message);
  assert.equal(pyEqual(res.finalLocals.first_three, [3, 1, 4]), true);
  assert.equal(res.finalLocals.last_val, 9);
  assert.equal(res.finalLocals.has_five, true);
  assert.equal(res.finalLocals.not_ten, true);
  assert.equal(formatPyValue(res.finalLocals.first_three), '[3, 1, 4]');
});

test('pythonRunner enforces function local scope isolation and recursion', () => {
  const res = runPython(`
x = 100
def double_local(n):
    x = n * 2
    return x

def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

out = double_local(7)
fact5 = factorial(5)
`);
  assert.equal(res.ok, true, res.error?.message);
  assert.equal(res.finalLocals.x, 100);
  assert.equal(res.finalLocals.out, 14);
  assert.equal(res.finalLocals.fact5, 120);
});

test('pythonRunner records line-by-line execution trace with changedVars', () => {
  const res = runPython(`
total = 0
for n in [2, 4, 6]:
    total = total + n
print(total)
`);
  assert.equal(res.ok, true, res.error?.message);
  assert.deepEqual(res.output, ['12']);
  assert.ok(res.trace.length >= 5);
  assert.ok(res.trace.some((s) => s.changedVars.includes('total')));
});

test('pythonRunner halts infinite loops safely using maxSteps guard', () => {
  const res = runPython(
    `
i = 0
while i >= 0:
    i += 1
`,
    { maxSteps: 100 }
  );
  assert.equal(res.ok, false);
  assert.match(res.error?.message ?? '', /step limit|infinite/i);
});

test('pythonRunner handles binary search, CSV parsing, and sorted pairs via createPythonSession', () => {
  const code = `
def binary_search(nums, target):
    low = 0
    high = len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

def parse_row(line):
    parts = line.strip().split(",")
    if len(parts) != 2:
        return None
    return [int(parts[0]), float(parts[1])]

def sort_pairs(rows):
    return sorted(rows)
`;
  const { vm, initResult } = createPythonSession(code);
  assert.equal(initResult.ok, true, initResult.error?.message);

  const bs1 = vm.callFunction('binary_search', [[10, 20, 30, 40, 50], 40]);
  assert.equal(bs1.ok, true);
  assert.equal(bs1.value, 3);

  const bsMiss = vm.callFunction('binary_search', [[10, 20, 30], 25]);
  assert.equal(bsMiss.ok, true);
  assert.equal(bsMiss.value, -1);

  const parsed = vm.callFunction('parse_row', [' 14 , 18.6 ']);
  assert.equal(parsed.ok, true);
  assert.equal(pyEqual(parsed.value ?? null, [14, 18.6]), true);

  const invalid = vm.callFunction('parse_row', ['broken-line']);
  assert.equal(invalid.ok, true);
  assert.equal(invalid.value, null);

  const sorted = vm.callFunction('sort_pairs', [[[14, 18.6], [10, 17.2], [12, 17.9]]]);
  assert.equal(sorted.ok, true);
  assert.equal(
    pyEqual(sorted.value ?? null, [
      [10, 17.2],
      [12, 17.9],
      [14, 18.6],
    ]),
    true
  );

  assert.equal(pyTruthy([]), false);
  assert.equal(pyTruthy([0]), true);
  assert.equal(pyTruthy(null), false);
});
