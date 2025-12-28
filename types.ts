
export interface SVGLayer {
  id: string;
  name: string;
  content: string;
  thumbnail: string;
  type: 'group' | 'path' | 'element';
  elementCount: number;
  originalElement: Element;
}

export interface SVGAnalysis {
  originalWidth: string;
  originalHeight: string;
  viewBox: string;
  layers: SVGLayer[];
}
