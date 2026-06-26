/**
 * Shared map utilities to reduce code duplication in qgis2web.js.
 */

/**
 * Creates an ol.control.Control with a div element having the specified ID.
 *
 * @param {string} id - The DOM element ID for the container div
 * @returns {ol.control.Control}
 */
function createContainerControl(id) {
    return new ol.control.Control({
        element: (function() {
            var container = document.createElement('div');
            container.id = id;
            return container;
        })(),
    });
}

/**
 * Moves an element identified by className into a target container, if it exists.
 *
 * @param {string} className - The CSS class name to search for
 * @param {HTMLElement} targetContainer - The target DOM element
 * @param {string} [additionalClass] - Optional extra class to add to the element
 */
function moveControlToContainer(className, targetContainer, additionalClass) {
    var control = document.getElementsByClassName(className)[0];
    if (control) {
        if (additionalClass) {
            control.className += ' ' + additionalClass;
        }
        targetContainer.appendChild(control);
    }
}

/**
 * Builds popup HTML by iterating features at a given pixel.
 * Shared logic between hover (onPointerMove) and click (onSingleClickFeatures).
 *
 * @param {ol.Map} map - The OpenLayers map instance
 * @param {Array} pixel - The pixel coordinates [x, y]
 * @returns {Object} result
 * @returns {string} result.popupText - The generated popup HTML
 * @returns {ol.Feature|undefined} result.currentFeature - Last matched feature
 * @returns {ol.layer.Layer|undefined} result.currentLayer - Last matched layer
 * @returns {Array|undefined} result.clusteredFeatures - Clustered features if applicable
 * @returns {number|undefined} result.clusterLength - Length of clustered features
 */
function buildPopupContent(map, pixel) {
    var currentFeature;
    var currentLayer;
    var clusteredFeatures;
    var clusterLength;
    var popupText = '<ul>';

    map.forEachFeatureAtPixel(pixel, function(feature, layer) {
        if (layer && feature instanceof ol.Feature && (layer.get("interactive") || layer.get("interactive") === undefined)) {
            var doPopup = false;
            for (var k in layer.get('fieldImages')) {
                if (layer.get('fieldImages')[k] !== "Hidden") {
                    doPopup = true;
                }
            }
            currentFeature = feature;
            currentLayer = layer;
            clusteredFeatures = feature.get("features");
            if (clusteredFeatures) {
                clusterLength = clusteredFeatures.length;
            }
            if (typeof clusteredFeatures !== "undefined") {
                if (doPopup) {
                    for (var n = 0; n < clusteredFeatures.length; n++) {
                        var cf = clusteredFeatures[n];
                        var cfKeys = cf.getKeys();
                        popupText += '<li><table>';
                        popupText += '<a><b>' + layer.get('popuplayertitle') + '</b></a>';
                        popupText += createPopupField(cf, cfKeys, layer);
                        popupText += '</table></li>';
                    }
                }
            } else {
                var currentFeatureKeys = currentFeature.getKeys();
                if (doPopup) {
                    popupText += '<li><table>';
                    popupText += '<a><b>' + layer.get('popuplayertitle') + '</b></a>';
                    popupText += createPopupField(currentFeature, currentFeatureKeys, layer);
                    popupText += '</table></li>';
                }
            }
        }
    });

    if (popupText === '<ul>') {
        popupText = '';
    } else {
        popupText += '</ul>';
    }

    return {
        popupText: popupText,
        currentFeature: currentFeature,
        currentLayer: currentLayer,
        clusteredFeatures: clusteredFeatures,
        clusterLength: clusterLength
    };
}
