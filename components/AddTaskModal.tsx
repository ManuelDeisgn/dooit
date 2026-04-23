import { useState } from "react";
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Priority, PRIORITY_CONFIG, Todo } from "../constants/types";

type Props = {
  visible: boolean;
  onClose: () => void;
  onAdd: (todo: Omit<Todo, "id" | "createdAt" | "completed">) => void;
};

const QUICK_DATES = [
  { label: "Today", days: 0 },
  { label: "Tomorrow", days: 1 },
  { label: "In 3 days", days: 3 },
  { label: "Next week", days: 7 },
];

function addDays(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(23, 59, 0, 0);
  return d;
}

function formatDate(date: Date): string {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function AddTaskModal({ visible, onClose, onAdd }: Props) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);

  const handleAdd = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd({ title: trimmed, priority, dueDate });
    setTitle("");
    setPriority("medium");
    setDueDate(undefined);
    onClose();
  };

  const handleClose = () => {
    setTitle("");
    setPriority("medium");
    setDueDate(undefined);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <TouchableOpacity style={styles.backdrop} onPress={handleClose} />

        <View style={styles.sheet}>
          {/* Handle */}
          <View style={styles.handle} />

          <Text style={styles.sheetTitle}>New Task</Text>

          {/* Task Input */}
          <TextInput
            style={styles.input}
            placeholder="What needs to be done?"
            placeholderTextColor="#555"
            value={title}
            onChangeText={setTitle}
            autoFocus
            multiline
            maxLength={200}
          />

          {/* Priority */}
          <Text style={styles.sectionLabel}>Priority</Text>
          <View style={styles.priorityRow}>
            {(["low", "medium", "high"] as Priority[]).map((p) => {
              const cfg = PRIORITY_CONFIG[p];
              const active = priority === p;
              return (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.priorityBtn,
                    { borderColor: active ? cfg.color : "#2A2A38" },
                    active && { backgroundColor: cfg.bg },
                  ]}
                  onPress={() => setPriority(p)}
                >
                  <View
                    style={[styles.priorityDot, { backgroundColor: cfg.color }]}
                  />
                  <Text
                    style={[
                      styles.priorityLabel,
                      { color: active ? cfg.color : "#666" },
                    ]}
                  >
                    {cfg.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Due Date */}
          <Text style={styles.sectionLabel}>Due Date</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.dateScroll}
            contentContainerStyle={styles.dateRow}
          >
            <TouchableOpacity
              style={[styles.dateChip, !dueDate && styles.dateChipActive]}
              onPress={() => setDueDate(undefined)}
            >
              <Text
                style={[
                  styles.dateChipText,
                  !dueDate && styles.dateChipTextActive,
                ]}
              >
                No date
              </Text>
            </TouchableOpacity>

            {QUICK_DATES.map((qd) => {
              const d = addDays(qd.days);
              const active = dueDate?.toDateString() === d.toDateString();
              return (
                <TouchableOpacity
                  key={qd.label}
                  style={[styles.dateChip, active && styles.dateChipActive]}
                  onPress={() => setDueDate(d)}
                >
                  <Text
                    style={[
                      styles.dateChipText,
                      active && styles.dateChipTextActive,
                    ]}
                  >
                    {qd.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Add Button */}
          <TouchableOpacity
            style={[styles.addBtn, !title.trim() && styles.addBtnDisabled]}
            onPress={handleAdd}
            disabled={!title.trim()}
          >
            <Text style={styles.addBtnText}>Add Task</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const BG = "#0F0F13";
const CARD = "#1A1A22";
const BORDER = "#2A2A38";
const ACCENT = "#7C6EFA";

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    backgroundColor: "#16161E",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 12,
    borderWidth: 1,
    borderColor: BORDER,
    borderBottomWidth: 0,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#333",
    alignSelf: "center",
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  input: {
    backgroundColor: CARD,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#fff",
    fontSize: 16,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 24,
    minHeight: 52,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#555",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  priorityRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  priorityBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: CARD,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  dateScroll: {
    marginBottom: 28,
  },
  dateRow: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 8,
  },
  dateChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
  },
  dateChipActive: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  dateChipText: {
    color: "#666",
    fontSize: 13,
    fontWeight: "600",
  },
  dateChipTextActive: {
    color: "#fff",
  },
  addBtn: {
    backgroundColor: ACCENT,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  addBtnDisabled: {
    opacity: 0.4,
  },
  addBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
});
