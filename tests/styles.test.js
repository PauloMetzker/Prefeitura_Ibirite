/**
 * Unit tests for style modules (styles/*_style.js)
 * Tests the style functions and category-based styling logic.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Mock OpenLayers
const mockStyleInstance = { type: 'Style' };
const mockStrokeInstance = { type: 'Stroke' };
const mockFillInstance = { type: 'Fill' };

global.ol = {
  style: {
    Style: jest.fn(() => mockStyleInstance),
    Stroke: jest.fn(() => mockStrokeInstance),
    Fill: jest.fn(() => mockFillInstance)
  }
};

// Mock createTextStyle (it's used by all style modules)
global.createTextStyle = jest.fn(() => null);

// Helper to load a style file into global scope via sandbox
function loadStyle(filename) {
  const code = fs.readFileSync(
    path.resolve(__dirname, '../styles', filename), 'utf8'
  );
  const sandbox = {
    ol: global.ol,
    createTextStyle: global.createTextStyle,
    String, Math, parseInt, parseFloat
  };
  vm.runInNewContext(code, sandbox);
  // Copy style functions and category functions to global
  Object.keys(sandbox).forEach(key => {
    if (key.startsWith('style_') || key.startsWith('categories_')) {
      global[key] = sandbox[key];
    }
  });
}

// Helper to create a mock feature
function createMockFeature(properties = {}) {
  return {
    get: jest.fn((key) => properties[key] !== undefined ? properties[key] : null)
  };
}

describe('limco_1_style', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(() => {
    loadStyle('limco_1_style.js');
  });

  test('style_limco_1 is defined as a function', () => {
    expect(typeof style_limco_1).toBe('function');
  });

  test('returns an array with one style', () => {
    const feature = createMockFeature();
    const result = style_limco_1(feature, 1);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
  });

  test('creates Style with stroke color rgba(35,35,35,1.0)', () => {
    const feature = createMockFeature();
    style_limco_1(feature, 1);
    expect(ol.style.Stroke).toHaveBeenCalledWith(
      expect.objectContaining({ color: 'rgba(35,35,35,1.0)' })
    );
  });

  test('creates Style with fill color rgba(183,72,75,1.0)', () => {
    const feature = createMockFeature();
    style_limco_1(feature, 1);
    expect(ol.style.Fill).toHaveBeenCalledWith(
      expect.objectContaining({ color: 'rgba(183,72,75,1.0)' })
    );
  });

  test('calls createTextStyle with correct parameters', () => {
    const feature = createMockFeature();
    style_limco_1(feature, 2);
    expect(createTextStyle).toHaveBeenCalledWith(
      feature, 2, '', '10px, sans-serif', '#000000', 'point', '', 0
    );
  });
});

describe('vias_2_style', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(() => {
    loadStyle('vias_2_style.js');
  });

  test('style_vias_2 is defined as a function', () => {
    expect(typeof style_vias_2).toBe('function');
  });

  test('returns an array with one style', () => {
    const feature = createMockFeature();
    const result = style_vias_2(feature, 1);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
  });

  test('creates stroke with color rgba(232,113,141,1.0)', () => {
    const feature = createMockFeature();
    style_vias_2(feature, 1);
    expect(ol.style.Stroke).toHaveBeenCalledWith(
      expect.objectContaining({
        color: 'rgba(232,113,141,1.0)',
        lineCap: 'square',
        lineJoin: 'bevel'
      })
    );
  });

  test('uses line placement for text', () => {
    const feature = createMockFeature();
    style_vias_2(feature, 1);
    expect(createTextStyle).toHaveBeenCalledWith(
      feature, 1, '', '10px, sans-serif', '#000000', 'line', '', 0
    );
  });
});

describe('hidrop_3_style', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(() => {
    loadStyle('hidrop_3_style.js');
  });

  test('style_hidrop_3 is defined as a function', () => {
    expect(typeof style_hidrop_3).toBe('function');
  });

  test('returns an array with one style', () => {
    const feature = createMockFeature();
    const result = style_hidrop_3(feature, 1);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
  });

  test('creates fill with color rgba(11,113,255,1.0)', () => {
    const feature = createMockFeature();
    style_hidrop_3(feature, 1);
    expect(ol.style.Fill).toHaveBeenCalledWith(
      expect.objectContaining({ color: 'rgba(11,113,255,1.0)' })
    );
  });
});

describe('hidro_4_style (categories)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(() => {
    loadStyle('hidro_4_style.js');
  });

  test('style_hidro_4 is defined as a function', () => {
    expect(typeof style_hidro_4).toBe('function');
  });

  test('categories_hidro_4 is defined as a function', () => {
    expect(typeof categories_hidro_4).toBe('function');
  });

  test('returns style for "Córregos Principais" category', () => {
    const feature = createMockFeature({ class: 'Córregos Principais' });
    const result = style_hidro_4(feature, 1);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
  });

  test('Córregos Principais uses green stroke rgba(31,236,48,1.0)', () => {
    const feature = createMockFeature({ class: 'Córregos Principais' });
    style_hidro_4(feature, 1);
    expect(ol.style.Stroke).toHaveBeenCalledWith(
      expect.objectContaining({ color: 'rgba(31,236,48,1.0)' })
    );
  });

  test('returns style for "Lagos" category', () => {
    const feature = createMockFeature({ class: 'Lagos' });
    const result = style_hidro_4(feature, 1);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
  });

  test('Lagos uses blue stroke rgba(11,113,255,1.0)', () => {
    const feature = createMockFeature({ class: 'Lagos' });
    style_hidro_4(feature, 1);
    expect(ol.style.Stroke).toHaveBeenCalledWith(
      expect.objectContaining({ color: 'rgba(11,113,255,1.0)' })
    );
  });

  test('returns undefined for unknown category', () => {
    const feature = createMockFeature({ class: 'Unknown' });
    const result = style_hidro_4(feature, 1);
    expect(result).toBeUndefined();
  });

  test('uses line placement for text', () => {
    const feature = createMockFeature({ class: 'Lagos' });
    style_hidro_4(feature, 1);
    expect(createTextStyle).toHaveBeenCalledWith(
      feature, 1, '', '10px, sans-serif', '#000000', 'line', '', 0
    );
  });
});

describe('ferr_5_style', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(() => {
    loadStyle('ferr_5_style.js');
  });

  test('style_ferr_5 is defined as a function', () => {
    expect(typeof style_ferr_5).toBe('function');
  });

  test('creates stroke with color rgba(196,60,57,1.0)', () => {
    const feature = createMockFeature();
    style_ferr_5(feature, 1);
    expect(ol.style.Stroke).toHaveBeenCalledWith(
      expect.objectContaining({
        color: 'rgba(196,60,57,1.0)',
        lineCap: 'square',
        lineJoin: 'bevel',
        width: 0.988
      })
    );
  });

  test('uses line placement', () => {
    const feature = createMockFeature();
    style_ferr_5(feature, 1);
    expect(createTextStyle).toHaveBeenCalledWith(
      feature, 1, '', '10px, sans-serif', '#000000', 'line', '', 0
    );
  });
});

describe('lotes_6_style', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(() => {
    loadStyle('lotes_6_style.js');
  });

  test('style_lotes_6 is defined as a function', () => {
    expect(typeof style_lotes_6).toBe('function');
  });

  test('creates fill with color rgba(243,166,178,1.0)', () => {
    const feature = createMockFeature();
    style_lotes_6(feature, 1);
    expect(ol.style.Fill).toHaveBeenCalledWith(
      expect.objectContaining({ color: 'rgba(243,166,178,1.0)' })
    );
  });

  test('creates stroke with width 0.988', () => {
    const feature = createMockFeature();
    style_lotes_6(feature, 1);
    expect(ol.style.Stroke).toHaveBeenCalledWith(
      expect.objectContaining({ width: 0.988 })
    );
  });
});

describe('quadras_7_style', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(() => {
    loadStyle('quadras_7_style.js');
  });

  test('style_quadras_7 is defined as a function', () => {
    expect(typeof style_quadras_7).toBe('function');
  });

  test('creates fill with color rgba(152,125,183,1.0)', () => {
    const feature = createMockFeature();
    style_quadras_7(feature, 1);
    expect(ol.style.Fill).toHaveBeenCalledWith(
      expect.objectContaining({ color: 'rgba(152,125,183,1.0)' })
    );
  });

  test('uses point placement', () => {
    const feature = createMockFeature();
    style_quadras_7(feature, 1);
    expect(createTextStyle).toHaveBeenCalledWith(
      feature, 1, '', '10px, sans-serif', '#000000', 'point', '', 0
    );
  });
});

describe('edif_8_style', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(() => {
    loadStyle('edif_8_style.js');
  });

  test('style_edif_8 is defined as a function', () => {
    expect(typeof style_edif_8).toBe('function');
  });

  test('creates fill with color rgba(11,113,255,1.0)', () => {
    const feature = createMockFeature();
    style_edif_8(feature, 1);
    expect(ol.style.Fill).toHaveBeenCalledWith(
      expect.objectContaining({ color: 'rgba(11,113,255,1.0)' })
    );
  });

  test('creates stroke with butt lineCap and miter lineJoin', () => {
    const feature = createMockFeature();
    style_edif_8(feature, 1);
    expect(ol.style.Stroke).toHaveBeenCalledWith(
      expect.objectContaining({
        lineCap: 'butt',
        lineJoin: 'miter'
      })
    );
  });
});
