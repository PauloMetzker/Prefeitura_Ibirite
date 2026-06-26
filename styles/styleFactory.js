/**
 * Shared style factory for creating OpenLayers style functions.
 * Eliminates duplicated boilerplate across individual layer style files.
 */

/**
 * Creates a simple style function for a layer with a single stroke (and optional fill).
 *
 * @param {Object} config
 * @param {string} config.strokeColor - Stroke color (rgba string)
 * @param {number} [config.strokeWidth=0.988] - Stroke width
 * @param {string|null} [config.lineDash=null] - Line dash pattern
 * @param {string} [config.lineCap='square'] - Line cap style
 * @param {string} [config.lineJoin='bevel'] - Line join style
 * @param {string|null} [config.fillColor=null] - Fill color (rgba string), null for no fill
 * @param {string} [config.featureProperty=''] - Feature property to read for label value
 * @param {string} [config.labelFont='10px, sans-serif'] - Label font
 * @param {string} [config.labelFill='#000000'] - Label fill color
 * @param {string} [config.bufferColor=''] - Text buffer color
 * @param {number} [config.bufferWidth=0] - Text buffer width
 * @param {string} [config.placement='point'] - Text placement ('point' or 'line')
 * @returns {Function} OpenLayers style function
 */
function createLayerStyle(config) {
    var strokeColor = config.strokeColor;
    var strokeWidth = config.strokeWidth !== undefined ? config.strokeWidth : 0.988;
    var lineDash = config.lineDash !== undefined ? config.lineDash : null;
    var lineCap = config.lineCap || 'square';
    var lineJoin = config.lineJoin || 'bevel';
    var fillColor = config.fillColor || null;
    var featureProperty = config.featureProperty || '';
    var labelFont = config.labelFont || '10px, sans-serif';
    var labelFill = config.labelFill || '#000000';
    var bufferColor = config.bufferColor || '';
    var bufferWidth = config.bufferWidth || 0;
    var placement = config.placement || 'point';

    return function(feature, resolution) {
        var context = {
            feature: feature,
            variables: {}
        };

        var labelText = '';
        var value = feature.get(featureProperty);
        if (featureProperty !== null) {
            labelText = String('');
        }

        var styleConfig = {
            stroke: new ol.style.Stroke({
                color: strokeColor,
                lineDash: lineDash,
                lineCap: lineCap,
                lineJoin: lineJoin,
                width: strokeWidth
            }),
            text: createTextStyle(feature, resolution, labelText, labelFont,
                                  labelFill, placement, bufferColor,
                                  bufferWidth)
        };

        if (fillColor) {
            styleConfig.fill = new ol.style.Fill({ color: fillColor });
        }

        return [new ol.style.Style(styleConfig)];
    };
}

/**
 * Creates a categorized style function that returns different styles based on a feature property.
 *
 * @param {Object} config
 * @param {string} config.featureProperty - Feature property to categorize on
 * @param {Object} config.categories - Map of category value to style config
 * @param {string} config.categories[].strokeColor - Stroke color for category
 * @param {number} [config.categories[].strokeWidth=0.988] - Stroke width
 * @param {string|null} [config.categories[].lineDash=null] - Line dash pattern
 * @param {string} [config.categories[].lineCap='square'] - Line cap style
 * @param {string} [config.categories[].lineJoin='bevel'] - Line join style
 * @param {string|null} [config.categories[].fillColor=null] - Fill color
 * @param {string} [config.labelFont='10px, sans-serif'] - Label font
 * @param {string} [config.labelFill='#000000'] - Label fill color
 * @param {string} [config.bufferColor=''] - Text buffer color
 * @param {number} [config.bufferWidth=0] - Text buffer width
 * @param {string} [config.placement='line'] - Text placement
 * @returns {Function} OpenLayers style function
 */
function createCategorizedStyle(config) {
    var featureProperty = config.featureProperty;
    var categories = config.categories;
    var labelFont = config.labelFont || '10px, sans-serif';
    var labelFill = config.labelFill || '#000000';
    var bufferColor = config.bufferColor || '';
    var bufferWidth = config.bufferWidth || 0;
    var placement = config.placement || 'line';

    return function(feature, resolution) {
        var context = {
            feature: feature,
            variables: {}
        };

        var labelText = '';
        var value = feature.get(featureProperty);
        if ('' !== null) {
            labelText = String('');
        }

        var valueStr = (value !== null && value !== undefined) ? value.toString() : 'default';
        var catConfig = categories[valueStr];
        if (!catConfig) {
            return [];
        }

        var styleConfig = {
            stroke: new ol.style.Stroke({
                color: catConfig.strokeColor,
                lineDash: catConfig.lineDash !== undefined ? catConfig.lineDash : null,
                lineCap: catConfig.lineCap || 'square',
                lineJoin: catConfig.lineJoin || 'bevel',
                width: catConfig.strokeWidth !== undefined ? catConfig.strokeWidth : 0.988
            }),
            text: createTextStyle(feature, resolution, labelText, labelFont,
                                  labelFill, placement, bufferColor,
                                  bufferWidth)
        };

        if (catConfig.fillColor) {
            styleConfig.fill = new ol.style.Fill({ color: catConfig.fillColor });
        }

        return [new ol.style.Style(styleConfig)];
    };
}
