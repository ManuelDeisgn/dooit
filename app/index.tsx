import { useRef, useState } from "react";
import {
  Animated,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import AddTaskModal from "../components/AddTaskModal";
import { Priority, PRIORITY_CONFIG, Todo } from "../constants/types";

function formatDueDate(date: Date): { label: string; overdue: boolean } {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(date);
  due.setHours(0, 0, 0, 0);

  const diff = Math.round((due.getTime() - now.getTime()) / 86400000);
  const overdue = diff < 0;

  if (diff === 0) return { label: "Today", overdue: false };
  if (diff === 1) return { label: "Tomorrow", overdue: false };
  if (diff === -1) return { label: "Yesterday", overdue: true };
  if (overdue) return { label: `${Math.abs(diff)}d overdue`, overdue: true };
  return {
    label: due.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    overdue: false,
  };
}

export default function Index() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [modalVisible, setModalVisible] = useState(false);

  const addTodo = (data: Omit<Todo, "id" | "createdAt" | "completed">) => {
    setTodos((prev) => [
      {
        ...data,
        id: Date.now().toString(),
        completed: false,
        createdAt: new Date(),
      },
      ...prev,
    ]);
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTodos = todos
    .filter((t) => {
      if (filter === "active") return !t.completed;
      if (filter === "done") return t.completed;
      return true;
    })
    .sort((a, b) => {
      const pOrder: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (pOrder[a.priority] !== pOrder[b.priority])
        return pOrder[a.priority] - pOrder[b.priority];
      if (a.dueDate && b.dueDate)
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    });

  const activeCount = todos.filter((t) => !t.completed).length;
  const overdueCount = todos.filter(
    (t) =>
      !t.completed &&
      t.dueDate &&
      new Date(t.dueDate).setHours(0, 0, 0, 0) <
        new Date().setHours(0, 0, 0, 0),
  ).length;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>dooit</Text>
          <Text style={styles.subtitle}>
            {overdueCount > 0
              ? `⚠ ${overdueCount} overdue · ${activeCount} left`
              : activeCount > 0
                ? `${activeCount} task${activeCount > 1 ? "s" : ""} left`
                : todos.length > 0
                  ? "all done ✓"
                  : "nothing yet"}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.fabHeader}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.fabHeaderText}>+ New</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filters}>
        {(["all", "active", "done"] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterText,
                filter === f && styles.filterTextActive,
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={filteredTodos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {filter === "done"
              ? "nothing completed yet"
              : filter === "active"
                ? "no active tasks"
                : "tap '+ New' to add your first task"}
          </Text>
        }
        renderItem={({ item }) => (
          <TodoRow
            todo={item}
            onToggle={() => toggleTodo(item.id)}
            onDelete={() => deleteTodo(item.id)}
          />
        )}
      />

      <AddTaskModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={addTodo}
      />
    </SafeAreaView>
  );
}

function TodoRow({
  todo,
  onToggle,
  onDelete,
}: {
  todo: Todo;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const cfg = PRIORITY_CONFIG[todo.priority];
  const due = todo.dueDate ? formatDueDate(new Date(todo.dueDate)) : null;

  const handleToggle = () => {
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.96,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 70,
        useNativeDriver: true,
      }),
    ]).start();
    onToggle();
  };

  return (
    <Animated.View
      style={[
        styles.row,
        { transform: [{ scale }] },
        {
          borderLeftColor: todo.completed ? "#2A2A38" : cfg.color,
          borderLeftWidth: 3,
        },
      ]}
    >
      <TouchableOpacity style={styles.check} onPress={handleToggle}>
        <View style={[styles.circle, todo.completed && styles.circleChecked]}>
          {todo.completed && <Text style={styles.checkMark}>✓</Text>}
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.rowContent} onPress={handleToggle}>
        <Text
          style={[styles.todoTitle, todo.completed && styles.todoTitleDone]}
          numberOfLines={2}
        >
          {todo.title}
        </Text>

        <View style={styles.metaRow}>
          <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
            <View style={[styles.badgeDot, { backgroundColor: cfg.color }]} />
            <Text style={[styles.badgeText, { color: cfg.color }]}>
              {cfg.label}
            </Text>
          </View>

          {due && (
            <View
              style={[
                styles.badge,
                due.overdue ? styles.badgeOverdue : styles.badgeDate,
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  due.overdue ? styles.badgeTextOverdue : styles.badgeTextDate,
                ]}
              >
                {due.overdue ? "⚠ " : "📅 "}
                {due.label}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
        <Text style={styles.deleteBtnText}>×</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const BG = "#0F0F13";
const CARD = "#1A1A22";
const BORDER = "#2A2A38";
const ACCENT = "#7C6EFA";

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },

  header: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { fontSize: 40, fontWeight: "800", color: "#fff", letterSpacing: -2 },
  subtitle: { fontSize: 13, color: "#555", marginTop: 2, fontWeight: "500" },
  fabHeader: {
    backgroundColor: ACCENT,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  fabHeaderText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  filters: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: CARD,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: BORDER,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: "center",
  },
  filterTabActive: { backgroundColor: ACCENT },
  filterText: { color: "#666", fontSize: 13, fontWeight: "600" },
  filterTextActive: { color: "#fff" },

  list: { paddingHorizontal: 20, paddingBottom: 40, gap: 10 },
  emptyText: {
    textAlign: "center",
    color: "#444",
    fontSize: 15,
    marginTop: 60,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD,
    borderRadius: 14,
    paddingVertical: 14,
    paddingRight: 12,
    paddingLeft: 14,
    borderWidth: 1,
    borderColor: BORDER,
    gap: 12,
    overflow: "hidden",
  },
  check: { padding: 2 },
  circle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#444",
    alignItems: "center",
    justifyContent: "center",
  },
  circleChecked: { backgroundColor: ACCENT, borderColor: ACCENT },
  checkMark: { color: "#fff", fontSize: 13, fontWeight: "700" },

  rowContent: { flex: 1, gap: 6 },
  todoTitle: { color: "#fff", fontSize: 15, fontWeight: "500", lineHeight: 20 },
  todoTitleDone: { color: "#444", textDecorationLine: "line-through" },

  metaRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 11, fontWeight: "600" },
  badgeDate: { backgroundColor: "#1E1E2E" },
  badgeTextDate: { color: "#888" },
  badgeOverdue: { backgroundColor: "#F8717118" },
  badgeTextOverdue: { color: "#F87171" },

  deleteBtn: { padding: 4 },
  deleteBtnText: {
    color: "#444",
    fontSize: 22,
    lineHeight: 24,
    fontWeight: "300",
  },
});
