export type Role = { id: string; name: string; description?: string }
export type Permission = { id: string; name: string; description?: string; group?: string }
export type Assignments = Record<string, Record<string, boolean>> 