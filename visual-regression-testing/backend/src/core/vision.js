import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const GRAY_ALPHA = 0.1;
const REGION_CELL_SIZE = 16;
const MAX_REGIONS = 50;

function normalizeToCanvas(png, targetWidth, targetHeight) {
  const canvas = new PNG({ width: targetWidth, height: targetHeight });

  canvas.data.fill(255);

  for (let y = 0; y < targetHeight; y++) {
    if (y < png.height) {
      const srcStart = y * png.width * 4;
      const destStart = y * targetWidth * 4;
      const length = Math.min(png.width, targetWidth) * 4;
      png.data.copy(canvas.data, destStart, srcStart, srcStart + length);
    }
  }

  return canvas;
}

function isMarkedRed(data, idx) {
  return data[idx] === 255 && data[idx + 1] === 0 && data[idx + 2] === 0;
}

function markRed(data, idx) {
  data[idx] = 255;
  data[idx + 1] = 0;
  data[idx + 2] = 0;
  data[idx + 3] = 255;
}

function markGrayFrom(sourceData, sourceIdx, targetData, targetIdx) {
  const luma =
    sourceData[sourceIdx] * 0.29889531 +
    sourceData[sourceIdx + 1] * 0.58662247 +
    sourceData[sourceIdx + 2] * 0.11448223;
  const value = Math.round(255 + (luma - 255) * GRAY_ALPHA);
  targetData[targetIdx] = value;
  targetData[targetIdx + 1] = value;
  targetData[targetIdx + 2] = value;
  targetData[targetIdx + 3] = 255;
}

function colorsSimilar(dataA, idxA, dataB, idxB, tolSq) {
  const dr = dataA[idxA] - dataB[idxB];
  const dg = dataA[idxA + 1] - dataB[idxB + 1];
  const db = dataA[idxA + 2] - dataB[idxB + 2];
  return dr * dr + dg * dg + db * db <= tolSq;
}

function hasSimilarNeighbor(sourceData, sourceIdx, targetData, x, y, width, height, radius, tolSq) {
  for (let dy = -radius; dy <= radius; dy++) {
    const ny = y + dy;
    if (ny < 0 || ny >= height) continue;
    for (let dx = -radius; dx <= radius; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      if (nx < 0 || nx >= width) continue;
      const idx = (ny * width + nx) * 4;
      if (colorsSimilar(sourceData, sourceIdx, targetData, idx, tolSq)) {
        return true;
      }
    }
  }
  return false;
}

function markSizeMismatch(diff, baseline, current, maxWidth, maxHeight) {
  let marked = 0;

  for (let y = 0; y < maxHeight; y++) {
    for (let x = 0; x < maxWidth; x++) {
      const insideBaseline = x < baseline.width && y < baseline.height;
      const insideCurrent = x < current.width && y < current.height;
      if (insideBaseline && insideCurrent) continue;

      const idx = (y * maxWidth + x) * 4;
      if (!isMarkedRed(diff.data, idx)) {
        markRed(diff.data, idx);
        marked += 1;
      }
    }
  }

  return marked;
}

function applyShiftTolerance(diff, baselineCanvas, currentCanvas, baseline, current, maxWidth, threshold, radius) {
  const minWidth = Math.min(baseline.width, current.width);
  const minHeight = Math.min(baseline.height, current.height);
  const channelTol = threshold * 255;
  const tolSq = 3 * channelTol * channelTol;
  let reclassified = 0;

  for (let y = 0; y < minHeight; y++) {
    for (let x = 0; x < minWidth; x++) {
      const idx = (y * maxWidth + x) * 4;
      if (!isMarkedRed(diff.data, idx)) continue;

      const baselineMoved = hasSimilarNeighbor(
        baselineCanvas.data, idx, currentCanvas.data, x, y, maxWidth, minHeight, radius, tolSq
      );
      if (!baselineMoved) continue;

      const currentMoved = hasSimilarNeighbor(
        currentCanvas.data, idx, baselineCanvas.data, x, y, maxWidth, minHeight, radius, tolSq
      );
      if (!currentMoved) continue;

      markGrayFrom(baselineCanvas.data, idx, diff.data, idx);
      reclassified += 1;
    }
  }

  return reclassified;
}

function extractDiffRegions(diff, maxWidth, maxHeight) {
  const cellsW = Math.ceil(maxWidth / REGION_CELL_SIZE);
  const cellsH = Math.ceil(maxHeight / REGION_CELL_SIZE);
  const INT32_MAX = 0x7fffffff;
  const cellHasDiff = new Uint8Array(cellsW * cellsH);
  const cellPixels = new Uint32Array(cellsW * cellsH);
  const cellMinX = new Int32Array(cellsW * cellsH).fill(INT32_MAX);
  const cellMinY = new Int32Array(cellsW * cellsH).fill(INT32_MAX);
  const cellMaxX = new Int32Array(cellsW * cellsH).fill(-1);
  const cellMaxY = new Int32Array(cellsW * cellsH).fill(-1);

  for (let y = 0; y < maxHeight; y++) {
    for (let x = 0; x < maxWidth; x++) {
      const idx = (y * maxWidth + x) * 4;
      if (!isMarkedRed(diff.data, idx)) continue;

      const cell = Math.floor(y / REGION_CELL_SIZE) * cellsW + Math.floor(x / REGION_CELL_SIZE);
      cellHasDiff[cell] = 1;
      cellPixels[cell] += 1;
      if (x < cellMinX[cell]) cellMinX[cell] = x;
      if (y < cellMinY[cell]) cellMinY[cell] = y;
      if (x > cellMaxX[cell]) cellMaxX[cell] = x;
      if (y > cellMaxY[cell]) cellMaxY[cell] = y;
    }
  }

  const visited = new Uint8Array(cellsW * cellsH);
  const regions = [];

  for (let start = 0; start < cellHasDiff.length; start++) {
    if (!cellHasDiff[start] || visited[start]) continue;

    let minX = Number.MAX_SAFE_INTEGER;
    let minY = Number.MAX_SAFE_INTEGER;
    let maxX = -1;
    let maxY = -1;
    let pixels = 0;

    const queue = [start];
    visited[start] = 1;

    while (queue.length > 0) {
      const cell = queue.pop();
      const cx = cell % cellsW;
      const cy = Math.floor(cell / cellsW);

      pixels += cellPixels[cell];
      if (cellMinX[cell] < minX) minX = cellMinX[cell];
      if (cellMinY[cell] < minY) minY = cellMinY[cell];
      if (cellMaxX[cell] > maxX) maxX = cellMaxX[cell];
      if (cellMaxY[cell] > maxY) maxY = cellMaxY[cell];

      const neighbors = [
        cx > 0 ? cell - 1 : -1,
        cx < cellsW - 1 ? cell + 1 : -1,
        cy > 0 ? cell - cellsW : -1,
        cy < cellsH - 1 ? cell + cellsW : -1,
      ];
      for (const next of neighbors) {
        if (next >= 0 && cellHasDiff[next] && !visited[next]) {
          visited[next] = 1;
          queue.push(next);
        }
      }
    }

    regions.push({
      x: minX,
      y: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
      pixels,
    });
  }

  regions.sort((a, b) => b.pixels - a.pixels);
  return regions.slice(0, MAX_REGIONS);
}

export function compareImages(baselineBuffer, currentBuffer, options = {}) {
  const { threshold = 0.1, ignoreAntialiasing = true, shiftTolerance = 0 } = options;

  const baseline = PNG.sync.read(baselineBuffer);
  const current = PNG.sync.read(currentBuffer);

  const maxWidth = Math.max(baseline.width, current.width);
  const maxHeight = Math.max(baseline.height, current.height);

  const normalizedBaseline = normalizeToCanvas(baseline, maxWidth, maxHeight);
  const normalizedCurrent = normalizeToCanvas(current, maxWidth, maxHeight);

  const diff = new PNG({ width: maxWidth, height: maxHeight });

  let mismatchedPixels = pixelmatch(
    normalizedBaseline.data,
    normalizedCurrent.data,
    diff.data,
    maxWidth,
    maxHeight,
    { threshold, includeAA: !ignoreAntialiasing, diffColor: [255, 0, 0] }
  );

  if (shiftTolerance > 0 && mismatchedPixels > 0) {
    mismatchedPixels -= applyShiftTolerance(
      diff, normalizedBaseline, normalizedCurrent, baseline, current, maxWidth, threshold, shiftTolerance
    );
  }

  if (baseline.width !== current.width || baseline.height !== current.height) {
    mismatchedPixels += markSizeMismatch(diff, baseline, current, maxWidth, maxHeight);
  }

  const diffRegions = mismatchedPixels > 0 ? extractDiffRegions(diff, maxWidth, maxHeight) : [];

  const totalPixels = maxWidth * maxHeight;
  const mismatchPercentage = (mismatchedPixels / totalPixels) * 100;

  const diffBuffer = PNG.sync.write(diff);

  return { diffBuffer, mismatchPercentage, mismatchedPixels, totalPixels, diffRegions };
}
