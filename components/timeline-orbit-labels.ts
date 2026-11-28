import type { ProjectedColumn } from './timeline-orbit-scene'

type Box = { x: number; y: number; width: number; height: number }

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function overlap(first: Box, second: Box) {
  const width = Math.min(first.x + first.width + 4, second.x + second.width) - Math.max(first.x - 4, second.x)
  const height = Math.min(first.y + first.height + 4, second.y + second.height) - Math.max(first.y - 4, second.y)
  return Math.max(0, width) * Math.max(0, height)
}

export function orbitLabelLayout(
  columns: ProjectedColumn[],
  selectedIndex: number,
  width: number,
  height: number,
  annotationHeight: number,
) {
  const active = columns[selectedIndex]
  const compact = width < 720
  const gap = 44
  const annotationWidth = compact ? width - 24 : Math.min(272, width * 0.33)
  const columnBoxes = columns.map(column => ({
    x: column.x - 14,
    y: column.y - 12,
    width: 28,
    height: Math.max(24, column.baseY - column.y + 16),
  }))
  const maxX = width - annotationWidth - 14
  const maxY = height - annotationHeight - 14
  const nearY = clamp(active.y - 34, 98, maxY)
  let annotation = {
    x: compact ? 12 : clamp(active.x + gap, 14, maxX),
    y: compact ? height - 12 - annotationHeight : nearY,
    width: annotationWidth,
    height: annotationHeight,
  }

  if (!compact) {
    const columnsAround = [active.x + gap, active.x - gap - annotationWidth, maxX, 14]
    const rowsAround = [nearY, nearY - 112, nearY + 112, 98, maxY]
    let bestScore = Infinity

    for (const x of columnsAround) {
      for (const y of rowsAround) {
        const candidate = { ...annotation, x: clamp(x, 14, maxX), y: clamp(y, 98, maxY) }
        const coverage = columnBoxes.reduce((total, box) => total + overlap(candidate, box), 0)
        const distance = leaderLine(active.x, active.y, candidate).length
        const score = coverage * 2 + distance
        if (score >= bestScore) continue
        annotation = candidate
        bestScore = score
      }
    }
  }

  const labelWidth = compact ? 92 : 128
  const labelHeight = compact ? 39 : 41
  const occupied: Box[] = [annotation]
  const top = compact ? 76 : 95
  const ordered = columns.map((column, index) => ({ ...column, index })).sort((a, b) => a.y - b.y)
  const labels: (Box | undefined)[] = new Array(columns.length)

  for (const { x, y, index } of ordered) {
    if (index === selectedIndex) continue

    const outward = x < width / 2 ? -1 : 1
    const offsets = [
      [0, -labelHeight - 13],
      [outward * labelWidth * 0.65, -labelHeight - 13],
      [-outward * labelWidth * 0.65, -labelHeight - 13],
      [outward * (labelWidth / 2 + 19), -labelHeight / 2],
      [-outward * (labelWidth / 2 + 19), -labelHeight / 2],
      [0, -labelHeight * 2 - 21],
      [outward * (labelWidth / 2 + 24), 8],
      [-outward * (labelWidth / 2 + 24), 8],
    ]
    let best: Box | undefined
    let smallestOverlap = Infinity

    for (const [dx, dy] of offsets) {
      const label = {
        x: clamp(x - labelWidth / 2 + dx, 9, width - labelWidth - 9),
        y: clamp(y + dy, top, height - labelHeight - 9),
        width: labelWidth,
        height: labelHeight,
      }
      const overlapWithLabels = occupied.reduce((total, box) => total + overlap(label, box), 0)
      const overlapWithPoints = columnBoxes.reduce((total, column) => total + overlap(label, column), 0)
      const score = overlapWithLabels * 2 + overlapWithPoints
      if (score < smallestOverlap) {
        best = label
        smallestOverlap = score
      }
      if (score === 0) break
    }

    if (best) {
      occupied.push(best)
      labels[index] = best
    }
  }

  return { annotation, labels, compact }
}

export function leaderLine(x: number, y: number, box: Box) {
  const toX = clamp(x, box.x, box.x + box.width)
  const toY = clamp(y, box.y, box.y + box.height)
  const dx = toX - x
  const dy = toY - y

  return { length: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) }
}
