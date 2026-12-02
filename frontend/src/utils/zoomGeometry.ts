export interface Size {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface ZoomState extends Point {
  scale: number;
}

export function clampScale(scale: number): number {
  return Math.max(1, Math.min(4, scale));
}

export function constrainZoom(state: ZoomState, viewport: Size, image: Size): ZoomState {
  if (!viewport.width || !viewport.height || !image.width || !image.height) {
    return { scale: state.scale, x: 0, y: 0 };
  }
  const fit = Math.min(viewport.width / image.width, viewport.height / image.height);
  const maxX = Math.max(0, (image.width * fit * state.scale - viewport.width) / 2);
  const maxY = Math.max(0, (image.height * fit * state.scale - viewport.height) / 2);
  return {
    scale: state.scale,
    x: Math.max(-maxX, Math.min(maxX, state.x)),
    y: Math.max(-maxY, Math.min(maxY, state.y)),
  };
}

export function zoomAround(start: ZoomState, scale: number, from: Point, to: Point): ZoomState {
  const ratio = scale / start.scale;
  return {
    scale,
    x: to.x - (from.x - start.x) * ratio,
    y: to.y - (from.y - start.y) * ratio,
  };
}
