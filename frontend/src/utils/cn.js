/** Join truthy class names. */
export function cn(...values) {
  return values.filter(Boolean).join(' ');
}
