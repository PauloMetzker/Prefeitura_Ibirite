/**
 * Unit tests for resources/qgis2web_expressions.js
 * Tests math, string, conversion, and utility functions.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Load the expressions module into global scope
const code = fs.readFileSync(
  path.resolve(__dirname, '../resources/qgis2web_expressions.js'), 'utf8'
);

// Execute in a sandbox that shares our global, then extract functions
const sandbox = { Math, parseInt, parseFloat, String, Number, Date, RegExp, isNaN, isFinite };
vm.runInNewContext(code, sandbox);
// Copy all functions from sandbox to global
Object.keys(sandbox).forEach(key => {
  if (typeof sandbox[key] === 'function' && key.startsWith('fnc_')) {
    global[key] = sandbox[key];
  }
});

describe('Math functions', () => {
  describe('fnc_abs', () => {
    test('returns absolute value of positive number', () => {
      expect(fnc_abs([5], {})).toBe(5);
    });
    test('returns absolute value of negative number', () => {
      expect(fnc_abs([-3.7], {})).toBe(3.7);
    });
    test('returns 0 for zero', () => {
      expect(fnc_abs([0], {})).toBe(0);
    });
  });

  describe('fnc_degrees', () => {
    test('converts radians to degrees', () => {
      expect(fnc_degrees([Math.PI], {})).toBeCloseTo(180);
    });
    test('converts 0 radians to 0 degrees', () => {
      expect(fnc_degrees([0], {})).toBe(0);
    });
    test('converts pi/2 to 90 degrees', () => {
      expect(fnc_degrees([Math.PI / 2], {})).toBeCloseTo(90);
    });
  });

  describe('fnc_radians', () => {
    test('converts degrees to radians', () => {
      expect(fnc_radians([180], {})).toBeCloseTo(Math.PI);
    });
    test('converts 0 degrees to 0 radians', () => {
      expect(fnc_radians([0], {})).toBe(0);
    });
    test('converts 90 degrees to pi/2', () => {
      expect(fnc_radians([90], {})).toBeCloseTo(Math.PI / 2);
    });
  });

  describe('fnc_sqrt', () => {
    test('returns square root of 4', () => {
      expect(fnc_sqrt([4], {})).toBe(2);
    });
    test('returns square root of 0', () => {
      expect(fnc_sqrt([0], {})).toBe(0);
    });
    test('returns NaN for negative numbers', () => {
      expect(fnc_sqrt([-1], {})).toBeNaN();
    });
  });

  describe('fnc_cos', () => {
    test('cos(0) = 1', () => {
      expect(fnc_cos([0], {})).toBe(1);
    });
    test('cos(PI) = -1', () => {
      expect(fnc_cos([Math.PI], {})).toBeCloseTo(-1);
    });
  });

  describe('fnc_sin', () => {
    test('sin(0) = 0', () => {
      expect(fnc_sin([0], {})).toBe(0);
    });
    test('sin(PI/2) = 1', () => {
      expect(fnc_sin([Math.PI / 2], {})).toBeCloseTo(1);
    });
  });

  describe('fnc_tan', () => {
    test('tan(0) = 0', () => {
      expect(fnc_tan([0], {})).toBe(0);
    });
    test('tan(PI/4) = 1', () => {
      expect(fnc_tan([Math.PI / 4], {})).toBeCloseTo(1);
    });
  });

  describe('fnc_asin', () => {
    test('asin(0) = 0', () => {
      expect(fnc_asin([0], {})).toBe(0);
    });
    test('asin(1) = PI/2', () => {
      expect(fnc_asin([1], {})).toBeCloseTo(Math.PI / 2);
    });
  });

  describe('fnc_acos', () => {
    test('acos(1) = 0', () => {
      expect(fnc_acos([1], {})).toBe(0);
    });
    test('acos(0) = PI/2', () => {
      expect(fnc_acos([0], {})).toBeCloseTo(Math.PI / 2);
    });
  });

  describe('fnc_atan', () => {
    test('atan(0) = 0', () => {
      expect(fnc_atan([0], {})).toBe(0);
    });
    test('atan(1) = PI/4', () => {
      expect(fnc_atan([1], {})).toBeCloseTo(Math.PI / 4);
    });
  });

  describe('fnc_atan2', () => {
    test('calls Math.atan2 with values[0]', () => {
      // Source only passes values[0] to Math.atan2 (missing second arg)
      const result = fnc_atan2([1, 0], {});
      expect(result).toBeNaN();
    });
  });

  describe('fnc_exp', () => {
    test('exp(0) = 1', () => {
      expect(fnc_exp([0], {})).toBe(1);
    });
    test('exp(1) = e', () => {
      expect(fnc_exp([1], {})).toBeCloseTo(Math.E);
    });
  });

  describe('fnc_ln', () => {
    test('ln(1) = 0', () => {
      expect(fnc_ln([1], {})).toBe(0);
    });
    test('ln(e) = 1', () => {
      expect(fnc_ln([Math.E], {})).toBeCloseTo(1);
    });
  });

  describe('fnc_log', () => {
    test('log base 10 of 100 = 2', () => {
      expect(fnc_log([100, 10], {})).toBeCloseTo(2);
    });
    test('log base 2 of 8 = 3', () => {
      expect(fnc_log([8, 2], {})).toBeCloseTo(3);
    });
  });

  describe('fnc_round', () => {
    test('rounds 2.3 to 2', () => {
      expect(fnc_round([2.3], {})).toBe(2);
    });
    test('rounds 2.7 to 3', () => {
      expect(fnc_round([2.7], {})).toBe(3);
    });
    test('rounds 2.5 to 3', () => {
      expect(fnc_round([2.5], {})).toBe(3);
    });
  });

  describe('fnc_rand', () => {
    test('returns integer within range', () => {
      for (let i = 0; i < 100; i++) {
        const result = fnc_rand([1, 10], {});
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(10);
        expect(Number.isInteger(result)).toBe(true);
      }
    });
  });

  describe('fnc_randf', () => {
    test('returns float within range', () => {
      for (let i = 0; i < 100; i++) {
        const result = fnc_randf([1, 10], {});
        expect(result).toBeGreaterThanOrEqual(1);
      }
    });
  });

  describe('fnc_max', () => {
    test('returns max of multiple values', () => {
      expect(fnc_max([1, 5, 3, 2], {})).toBe(5);
    });
    test('returns max of single value', () => {
      expect(fnc_max([7], {})).toBe(7);
    });
    test('handles negative values', () => {
      expect(fnc_max([-1, -5, -3], {})).toBe(-1);
    });
  });

  describe('fnc_min', () => {
    test('returns min of multiple values', () => {
      expect(fnc_min([1, 5, 3, 2], {})).toBe(1);
    });
    test('returns min of single value', () => {
      expect(fnc_min([7], {})).toBe(7);
    });
    test('handles negative values', () => {
      expect(fnc_min([-1, -5, -3], {})).toBe(-5);
    });
  });

  describe('fnc_clamp', () => {
    test('clamps value within range', () => {
      expect(fnc_clamp([5, 1, 10], {})).toBe(5);
    });
    test('clamps value below min to min', () => {
      expect(fnc_clamp([0, 1, 10], {})).toBe(1);
    });
    test('clamps value above max to max', () => {
      expect(fnc_clamp([15, 1, 10], {})).toBe(10);
    });
  });

  describe('fnc_floor', () => {
    test('floors 2.9 to 2', () => {
      expect(fnc_floor([2.9], {})).toBe(2);
    });
    test('floors negative numbers correctly', () => {
      expect(fnc_floor([-2.1], {})).toBe(-3);
    });
  });

  describe('fnc_ceil', () => {
    test('ceils 2.1 to 3', () => {
      expect(fnc_ceil([2.1], {})).toBe(3);
    });
    test('ceils negative numbers correctly', () => {
      expect(fnc_ceil([-2.9], {})).toBe(-2);
    });
  });

  describe('fnc_pi', () => {
    test('returns PI', () => {
      expect(fnc_pi([], {})).toBeCloseTo(3.14159265);
    });
  });
});

describe('Conversion functions', () => {
  describe('fnc_to_int', () => {
    test('converts string to integer', () => {
      expect(fnc_to_int(['42'], {})).toBe(42);
    });
    test('converts float string to integer (truncates)', () => {
      expect(fnc_to_int(['3.7'], {})).toBe(3);
    });
    test('returns false for non-numeric string', () => {
      expect(fnc_to_int(['abc'], {})).toBe(false);
    });
    test('returns false for null-ish', () => {
      expect(fnc_to_int([null], {})).toBe(false);
    });
  });

  describe('fnc_to_real', () => {
    test('converts string to float', () => {
      expect(fnc_to_real(['3.14'], {})).toBeCloseTo(3.14);
    });
    test('converts integer string to float', () => {
      expect(fnc_to_real(['42'], {})).toBe(42);
    });
    test('returns false for non-numeric string', () => {
      expect(fnc_to_real(['abc'], {})).toBe(false);
    });
  });

  describe('fnc_to_string', () => {
    test('converts number to string', () => {
      expect(fnc_to_string([42], {})).toBe('42');
    });
    test('converts null to string', () => {
      expect(fnc_to_string([null], {})).toBe('null');
    });
    test('converts boolean to string', () => {
      expect(fnc_to_string([true], {})).toBe('true');
    });
  });
});

describe('String functions', () => {
  describe('fnc_lower', () => {
    test('converts string to lowercase', () => {
      expect(fnc_lower(['HELLO'], {})).toBe('hello');
    });
    test('returns false for non-string input', () => {
      expect(fnc_lower([123], {})).toBe(false);
    });
    test('handles mixed case', () => {
      expect(fnc_lower(['HeLLo WoRLd'], {})).toBe('hello world');
    });
  });

  describe('fnc_upper', () => {
    test('converts string to uppercase', () => {
      expect(fnc_upper(['hello'], {})).toBe('HELLO');
    });
    test('returns false for non-string input', () => {
      expect(fnc_upper([123], {})).toBe(false);
    });
    test('handles mixed case', () => {
      expect(fnc_upper(['HeLLo'], {})).toBe('HELLO');
    });
  });

  describe('fnc_title', () => {
    test('converts to title case', () => {
      expect(fnc_title(['hello world'], {})).toBe('Hello World');
    });
    test('returns false for non-string input', () => {
      expect(fnc_title([123], {})).toBe(false);
    });
    test('handles already capitalized string', () => {
      expect(fnc_title(['HELLO WORLD'], {})).toBe('Hello World');
    });
  });

  describe('fnc_trim', () => {
    test('trims whitespace from both ends', () => {
      expect(fnc_trim(['  hello  '], {})).toBe('hello');
    });
    test('returns false for non-string input', () => {
      expect(fnc_trim([123], {})).toBe(false);
    });
    test('handles only leading spaces', () => {
      expect(fnc_trim(['  hello'], {})).toBe('hello');
    });
  });

  describe('fnc_concat', () => {
    test('concatenates multiple values', () => {
      expect(fnc_concat(['hello', ' ', 'world'], {})).toBe('hello world');
    });
    test('handles empty array', () => {
      expect(fnc_concat([], {})).toBe('');
    });
    test('concatenates numbers as strings', () => {
      expect(fnc_concat([1, 2, 3], {})).toBe('123');
    });
  });

  describe('fnc_substr', () => {
    test('extracts substring with start and length', () => {
      expect(fnc_substr(['hello world', 0, 5], {})).toBe('hello');
    });
    test('returns false for null input', () => {
      expect(fnc_substr([null, 0, 5], {})).toBe(false);
    });
    test('returns false for non-numeric start', () => {
      expect(fnc_substr(['hello', 'abc', 3], {})).toBe(false);
    });
    test('extracts from position without length', () => {
      expect(fnc_substr(['hello world', 6, undefined], {})).toBe('world');
    });
  });

  describe('fnc_strpos', () => {
    test('finds position of substring (1-based)', () => {
      expect(fnc_strpos(['hello world', 'world'], {})).toBe(7);
    });
    test('returns 1 for match at start', () => {
      expect(fnc_strpos(['hello', 'hello'], {})).toBe(1);
    });
    test('returns null for null input', () => {
      expect(fnc_strpos([null, 'test'], {})).toBeNull();
    });
    test('returns null for null search string', () => {
      expect(fnc_strpos(['hello', null], {})).toBeNull();
    });
  });

  describe('fnc_char', () => {
    test('returns character for code point 65 (A)', () => {
      expect(fnc_char([65], {})).toBe('A');
    });
    test('returns null for NaN input', () => {
      expect(fnc_char([NaN], {})).toBeNull();
    });
    test('returns null for null/falsy input', () => {
      expect(fnc_char([0], {})).toBeNull();
    });
  });

  describe('fnc_regexp_replace', () => {
    test('replaces pattern match', () => {
      expect(fnc_regexp_replace(['hello world', 'world', 'there'], {})).toBe('hello there');
    });
    test('returns null for null input', () => {
      expect(fnc_regexp_replace([null, 'test', 'replaced'], {})).toBeNull();
    });
    test('replaces regex pattern', () => {
      expect(fnc_regexp_replace(['abc123', '\\d+', 'NUM'], {})).toBe('abcNUM');
    });
  });

  describe('fnc_regexp_substr', () => {
    test('extracts matching substring', () => {
      expect(fnc_regexp_substr(['abc123def', '\\d+'], {})).toBe('123');
    });
    test('returns null for null input', () => {
      expect(fnc_regexp_substr([null, '\\d+'], {})).toBeNull();
    });
  });
});

describe('Date/Time functions', () => {
  describe('fnc_now', () => {
    test('returns ISO string format', () => {
      const result = fnc_now([], {});
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });
});

describe('Geometry functions', () => {
  describe('fnc_azimuth', () => {
    test('returns false (not implemented)', () => {
      expect(fnc_azimuth([], {})).toBe(false);
    });
  });

  describe('fnc_project', () => {
    test('returns false (not implemented)', () => {
      expect(fnc_project([], {})).toBe(false);
    });
  });
});

describe('Stub functions (return false)', () => {
  const stubFunctions = [
    'fnc_scale_linear', 'fnc_scale_exp', 'fnc_to_datetime',
    'fnc_to_date', 'fnc_to_time', 'fnc_to_interval',
    'fnc_coalesce', 'fnc_if', 'fnc_aggregate',
    'fnc_relation_aggregate', 'fnc_count', 'fnc_count_distinct',
    'fnc_count_missing', 'fnc_minimum', 'fnc_maximum',
    'fnc_sum', 'fnc_mean', 'fnc_median', 'fnc_stdev',
    'fnc_range', 'fnc_minority', 'fnc_majority',
    'fnc_q1', 'fnc_q3', 'fnc_iqr',
    'fnc_levenshtein', 'fnc_longest_common_substring',
    'fnc_hamming_distance', 'fnc_soundex'
  ];

  stubFunctions.forEach(funcName => {
    test(`${funcName} returns false`, () => {
      expect(global[funcName]([], {})).toBe(false);
    });
  });
});
