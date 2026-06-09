export function getTripHash(destination, startDate) {
  return `packing_${destination.toLowerCase().replace(/\s+/g, '-')}_${startDate}`
}

export function loadCheckedState(tripHash) {
  try {
    const raw = localStorage.getItem(tripHash)
    if (!raw) return {}
    return JSON.parse(raw).checked || {}
  } catch {
    return {}
  }
}

export function saveCheckedState(tripHash, checkedMap) {
  try {
    localStorage.setItem(tripHash, JSON.stringify({ checked: checkedMap }))
  } catch {
    // localStorage unavailable — silently ignore
  }
}
