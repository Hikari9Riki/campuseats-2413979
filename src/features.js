export function updateRecentItems(items, viewedItem) {
  return [viewedItem, ...items.filter((item) => item.id !== viewedItem.id)].slice(0, 5)
}
