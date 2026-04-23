export type Priority = "low" | "medium" | "high";

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
  dueDate?: Date;
  priority: Priority;
};

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; bg: string }
> = {
  low: { label: "Low", color: "#4ADE80", bg: "#4ADE8018" },
  medium: { label: "Med", color: "#FACC15", bg: "#FACC1518" },
  high: { label: "High", color: "#F87171", bg: "#F8717118" },
};
