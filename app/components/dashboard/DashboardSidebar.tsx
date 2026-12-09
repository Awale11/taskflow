"use client";

interface DashboardSidebarProps {
  activeView: "dashboard" | "tasks";
  onNavigate: (view: "dashboard" | "tasks") => void;
  onCreateTask: () => void;
}

export default function DashboardSidebar({
  activeView,
  onNavigate,
  onCreateTask,
}: DashboardSidebarProps) {
  return (
    <aside className="hidden md:block w-64 min-h-screen bg-white border-r border-gray-200 p-6">
      <nav className="space-y-3">
        <button
          onClick={() => onNavigate("dashboard")}
          className={`w-full text-left px-4 py-3 rounded-lg font-medium ${
            activeView === "dashboard"
              ? "bg-blue-50 text-blue-700"
              : "text-gray-600"
          }`}
        >
          Dashboard
        </button>

        <button
          onClick={() => onNavigate("tasks")}
          className={`w-full text-left px-4 py-3 rounded-lg font-medium ${
            activeView === "tasks"
              ? "bg-blue-50 text-blue-700"
              : "text-gray-600"
          }`}
        >
          My Tasks
        </button>

        <button
          onClick={onCreateTask}
          className="w-full text-left px-4 py-3 rounded-lg font-medium text-gray-600"
        >
          Create Task
        </button>
      </nav>
    </aside>
  );
}

