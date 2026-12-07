// A "search area": the rectangle of the frame the processor is allowed to look
// in. Coordinates are video pixels, the same as the processor's CSV, with
// (0, 0) at the top-left. A region is { x, y, width, height }, or null for the
// whole frame.
//
// Mirrors Region / RegionImageBinarizer in the Java processor, so the live
// preview shows exactly what a job will do.

// Drags smaller than this (in video pixels) are treated as a click, not a box.
export const MIN_REGION_SIZE = 4;

// Builds a region from the two corners of a drag, in any direction, clamped to
// a frame of `frameWidth` x `frameHeight`. Both corners are pixels that are
// included. Returns null if the box is smaller than MIN_REGION_SIZE.
export function regionFromDrag(start, end, frameWidth, frameHeight) {
  const clampX = (v) => Math.min(frameWidth - 1, Math.max(0, Math.round(v)));
  const clampY = (v) => Math.min(frameHeight - 1, Math.max(0, Math.round(v)));

  const x1 = clampX(Math.min(start.x, end.x));
  const y1 = clampY(Math.min(start.y, end.y));
  const x2 = clampX(Math.max(start.x, end.x));
  const y2 = clampY(Math.max(start.y, end.y));

  const width = x2 - x1 + 1;
  const height = y2 - y1 + 1;
  if (width < MIN_REGION_SIZE || height < MIN_REGION_SIZE) return null;
  return { x: x1, y: y1, width, height };
}

export function regionContains(region, x, y) {
  return x >= region.x && y >= region.y && x < region.x + region.width && y < region.y + region.height;
}

// Sets every mask cell outside the region to 0, in place. `mask` is a
// Uint8Array of width * height cells, row by row. Does nothing for null.
export function applyRegion(mask, width, height, region) {
  if (!region) return mask;
  const x1 = Math.max(0, region.x);
  const y1 = Math.max(0, region.y);
  const x2 = Math.min(width, region.x + region.width); // exclusive
  const y2 = Math.min(height, region.y + region.height); // exclusive

  for (let y = 0; y < height; y++) {
    const row = y * width;
    if (y < y1 || y >= y2 || x1 >= x2) {
      mask.fill(0, row, row + width);
    } else {
      mask.fill(0, row, row + x1);
      mask.fill(0, row + x2, row + width);
    }
  }
  return mask;
}

// "x,y,width,height", the format the server and processor accept.
export function regionToParam(region) {
  return `${region.x},${region.y},${region.width},${region.height}`;
}

// Short label for the UI, e.g. "40, 60 · 300 × 200".
export function formatRegion(region) {
  return `${region.x}, ${region.y} · ${region.width} × ${region.height}`;
}

export function regionsEqual(a, b) {
  if (!a || !b) return !a && !b;
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}
