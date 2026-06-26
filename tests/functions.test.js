/**
 * Unit tests for resources/functions.js
 * Tests createTextStyle and stripe utility functions.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Mock the OpenLayers library
const mockTextInstance = { type: 'Text' };
const mockStrokeInstance = { type: 'Stroke' };
const mockFillInstance = { type: 'Fill' };

global.ol = {
  style: {
    Text: jest.fn(() => mockTextInstance),
    Stroke: jest.fn(() => mockStrokeInstance),
    Fill: jest.fn(() => mockFillInstance)
  }
};

// Mock document for stripe function (canvas)
let canvasCallCount = 0;
let mockContext;
let mockOuterContext;
let mockInnerPattern = { type: 'innerPattern' };
let mockOuterPattern = { type: 'outerPattern' };

global.document = {
  createElement: jest.fn(() => {
    canvasCallCount++;
    return {
      width: 0,
      height: 0,
      getContext: jest.fn(() => canvasCallCount === 1 ? mockContext : mockOuterContext)
    };
  })
};

// Mock screen object for stripe function
global.screen = { width: 1920, height: 1080 };

// Load functions.js into sandbox and extract functions
const code = fs.readFileSync(
  path.resolve(__dirname, '../resources/functions.js'), 'utf8'
);

const sandbox = {
  ol: global.ol,
  document: global.document,
  screen: global.screen,
  Math
};
vm.runInNewContext(code, sandbox);

// Extract exported functions
global.createTextStyle = sandbox.createTextStyle;
global.stripe = sandbox.stripe;

describe('createTextStyle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('returns undefined when feature.hide is true', () => {
    const feature = { hide: true };
    const result = createTextStyle(feature, 1, 'Label', '12px sans-serif',
      '#000', 'point', '#fff', 2);
    expect(result).toBeUndefined();
  });

  test('returns undefined when labelText is empty/falsy', () => {
    const feature = { hide: false };
    const result = createTextStyle(feature, 1, '', '12px sans-serif',
      '#000', 'point', '#fff', 2);
    expect(result).toBeUndefined();
  });

  test('returns undefined when labelText is null', () => {
    const feature = {};
    const result = createTextStyle(feature, 1, null, '12px sans-serif',
      '#000', 'point', '#fff', 2);
    expect(result).toBeUndefined();
  });

  test('creates text style with buffer when bufferWidth > 0', () => {
    const feature = {};
    const result = createTextStyle(feature, 1, 'Test Label', '14px Arial',
      '#333', 'point', '#ffffff', 3);

    expect(result).toBe(mockTextInstance);
    expect(ol.style.Stroke).toHaveBeenCalledWith({
      color: '#ffffff',
      width: 3
    });
    expect(ol.style.Text).toHaveBeenCalledWith({
      font: '14px Arial',
      text: 'Test Label',
      textBaseline: 'middle',
      textAlign: 'left',
      offsetX: 8,
      offsetY: 3,
      placement: 'point',
      maxAngle: 0,
      fill: mockFillInstance,
      stroke: mockStrokeInstance
    });
  });

  test('creates text style without buffer when bufferWidth is 0', () => {
    const feature = {};
    const result = createTextStyle(feature, 1, 'No Buffer', '10px sans-serif',
      '#000', 'line', '#fff', 0);

    expect(result).toBe(mockTextInstance);
    expect(ol.style.Text).toHaveBeenCalledWith(
      expect.objectContaining({
        text: 'No Buffer',
        placement: 'line',
        stroke: null
      })
    );
  });

  test('passes correct fill color', () => {
    const feature = {};
    createTextStyle(feature, 1, 'Color Test', '12px sans-serif',
      '#ff0000', 'point', '#000', 1);

    expect(ol.style.Fill).toHaveBeenCalledWith({ color: '#ff0000' });
  });

  test('uses placement parameter correctly', () => {
    const feature = {};
    createTextStyle(feature, 1, 'Placement', '12px sans-serif',
      '#000', 'line', '#fff', 1);

    expect(ol.style.Text).toHaveBeenCalledWith(
      expect.objectContaining({ placement: 'line' })
    );
  });
});

describe('stripe', () => {
  beforeEach(() => {
    canvasCallCount = 0;
    mockInnerPattern = { type: 'innerPattern' };
    mockOuterPattern = { type: 'outerPattern' };

    mockContext = {
      fillStyle: null,
      lineWidth: null,
      fillRect: jest.fn(),
      createPattern: jest.fn(() => mockInnerPattern)
    };

    mockOuterContext = {
      rotate: jest.fn(),
      translate: jest.fn(),
      fillStyle: null,
      fillRect: jest.fn(),
      createPattern: jest.fn(() => mockOuterPattern)
    };

    global.document.createElement.mockImplementation(() => {
      canvasCallCount++;
      return {
        width: 0,
        height: 0,
        getContext: jest.fn(() => canvasCallCount === 1 ? mockContext : mockOuterContext)
      };
    });
  });

  test('creates two canvas elements', () => {
    stripe(5, 3, 45, '#ff0000');
    expect(document.createElement).toHaveBeenCalledTimes(2);
    expect(document.createElement).toHaveBeenCalledWith('canvas');
  });

  test('sets inner canvas fillStyle to provided color', () => {
    stripe(5, 3, 45, '#ff0000');
    expect(mockContext.fillStyle).toBe('#ff0000');
  });

  test('sets inner canvas lineWidth to stripeWidth', () => {
    stripe(7, 3, 45, '#ff0000');
    expect(mockContext.lineWidth).toBe(7);
  });

  test('fills inner canvas rect with correct dimensions', () => {
    stripe(5, 3, 45, '#ff0000');
    expect(mockContext.fillRect).toHaveBeenCalledWith(0, 0, 1920, 5);
  });

  test('rotates outer canvas by given angle in radians', () => {
    stripe(5, 3, 45, '#ff0000');
    expect(mockOuterContext.rotate).toHaveBeenCalledWith((Math.PI / 180) * 45);
  });

  test('translates outer context to center', () => {
    stripe(5, 3, 90, '#ff0000');
    expect(mockOuterContext.translate).toHaveBeenCalledWith(-(1920 / 2), -(1080 / 2));
  });

  test('returns the outer pattern', () => {
    const result = stripe(5, 3, 45, '#ff0000');
    expect(result).toBe(mockOuterPattern);
  });

  test('creates repeat pattern for inner canvas', () => {
    stripe(5, 3, 45, '#ff0000');
    expect(mockContext.createPattern).toHaveBeenCalledWith(
      expect.anything(), 'repeat'
    );
  });

  test('creates no-repeat pattern for outer canvas', () => {
    stripe(5, 3, 45, '#ff0000');
    expect(mockOuterContext.createPattern).toHaveBeenCalledWith(
      expect.anything(), 'no-repeat'
    );
  });
});
