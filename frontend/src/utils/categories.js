/** Canonical category list — mirrors backend/src/utils/categories.js */
export const CATEGORIES = [
  'Engineering',
  'Architecture',
  'Mechanical',
  'Aerospace',
  'Simulation',
  'Materials',
  'Civil',
  'Product Design',
  'Automotive',
  'Marine',
]

export const CATEGORY_COLORS = {
  'Engineering':    '#0696d7',
  'Architecture':   '#8b5cf6',
  'Mechanical':     '#f59e0b',
  'Aerospace':      '#ef4444',
  'Simulation':     '#22c55e',
  'Materials':      '#00d2be',
  'Civil':          '#ffd700',
  'Product Design': '#e040fb',
  'Automotive':     '#ff6b35',
  'Marine':         '#4ecdc4',
}

export function getCategoryColor(cat) {
  return CATEGORY_COLORS[cat] || '#0696d7'
}
