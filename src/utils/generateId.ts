// Utility function to generate unique IDs
export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}