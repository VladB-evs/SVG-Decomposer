
import { SVGLayer, SVGAnalysis } from '../types';

export const processSVG = async (svgString: string): Promise<SVGAnalysis> => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const svgRoot = doc.querySelector('svg');

  if (!svgRoot) {
    throw new Error('Invalid SVG file: No root <svg> element found.');
  }

  const width = svgRoot.getAttribute('width') || 'auto';
  const height = svgRoot.getAttribute('height') || 'auto';
  const viewBox = svgRoot.getAttribute('viewBox') || `0 0 ${width} ${height}`;

  const persistentElements: Node[] = [];
  ['defs', 'style', 'symbol', 'linearGradient', 'radialGradient', 'mask', 'clipPath', 'filter'].forEach(tagName => {
    svgRoot.querySelectorAll(tagName).forEach(el => {
      if (el.parentNode === svgRoot) {
        persistentElements.push(el.cloneNode(true));
      }
    });
  });

  const layers: SVGLayer[] = [];

  // Get direct children as layers
  const rawElements = Array.from(svgRoot.children).filter(child => {
    const tagName = child.tagName.toLowerCase();
    return !['title', 'desc', 'defs', 'style', 'metadata', 'sodipodi', 'inkscape'].includes(tagName);
  });

  // REVERSE: In SVG, last elements are on top. 
  // Designers expect top elements first in the list.
  const layerElements = rawElements.reverse();

  layerElements.forEach((el, index) => {
    const layerId = el.getAttribute('id') || `layer-${index + 1}`;
    const layerType = el.tagName.toLowerCase() === 'g' ? 'group' : 'element';
    
    const elementCount = el.querySelectorAll('*').length + 1;

    const newSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    Array.from(svgRoot.attributes).forEach(attr => {
      newSvg.setAttribute(attr.name, attr.value);
    });

    // Ensure we preserve standard SVG attributes if they were missing but needed for rendering
    if (!newSvg.getAttribute('xmlns')) {
      newSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    }

    persistentElements.forEach(node => newSvg.appendChild(node.cloneNode(true)));
    newSvg.appendChild(el.cloneNode(true));

    const serializer = new XMLSerializer();
    const content = serializer.serializeToString(newSvg);
    
    const blob = new Blob([content], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    layers.push({
      id: layerId,
      name: el.getAttribute('id') || `Layer ${layerElements.length - index}`,
      content,
      thumbnail: url,
      type: layerType as any,
      elementCount,
      originalElement: el
    });
  });

  return {
    originalWidth: width,
    originalHeight: height,
    viewBox,
    layers
  };
};
