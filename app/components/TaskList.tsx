"use client";

// Bu interface, API'den beklediğimiz her görevin hangi alanlara sahip olduğunu TypeScript'e bildiriyor.
interface Task {
  _id: string;
  title: string;
  description: string;
  status: "pending" | "in-progress" | "completed";
}

interface TaskListProps {
  tasks: Task[];
  onTaskUpdated: (updatedTask: Task) => void;
  onTaskDeleted: (taskId: string) => void;
}

import React, { useState } from "react";

export default function TaskList({
  tasks,
  onTaskUpdated,
  onTaskDeleted,
}: TaskListProps) {
  //Task editing
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  //Task deleting
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  // For Task editing
  const handleUpdateTask = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editingTask) return;

    setSaving(true);
    setSaveError("");

    try {
      const response = await fetch(`/api/tasks/${editingTask._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editingTask.title,
          description: editingTask.description,
          status: editingTask.status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update task");
      }

      onTaskUpdated(data.data);

      setEditingTask(null);
    } catch (error) {
      console.error("Update task error:", error);

      setSaveError(
        error instanceof Error ? error.message : "Failed to update task",
      );
    } finally {
      setSaving(false);
    }
  };

  //Task deleting
  const handleDeleteTask = async (taskId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmed) return;

    setDeletingTaskId(taskId);
    setDeleteError("");

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete task");
      }

      //silme işlemi başarılı olduğunda DashboardContent'e silinen görevin ID'sini gönderiyoruz.
      onTaskDeleted(taskId);
    } catch (error) {
      console.error("Delete task error:", error);

      setDeleteError(
        error instanceof Error ? error.message : "Failed to delete task",
      );
    } finally {
      setDeletingTaskId(null);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto mt-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        My Tasks
      </h2>

      {/* for Task editing */}
      {editingTask && (
        <div className="bg-white p-6 rounded-xl shadow-md mb-6 border border-blue-200">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Edit Task</h3>

          {saveError && <p className="text-red-500 text-sm">{saveError}</p>}

          {deleteError && <p className="text-red-500 mb-4">{deleteError}</p>}

          <form onSubmit={handleUpdateTask} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>

              <input
                type="text"
                value={editingTask.title}
                onChange={(e) =>
                  setEditingTask({
                    ...editingTask,
                    title: e.target.value,
                  })
                }
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>

              <textarea
                value={editingTask.description}
                onChange={(e) =>
                  setEditingTask({
                    ...editingTask,
                    description: e.target.value,
                  })
                }
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>

              <select
                value={editingTask.status}
                onChange={(e) =>
                  setEditingTask({
                    ...editingTask,
                    status: e.target.value as Task["status"],
                  })
                }
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                disabled={saving}
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        {tasks.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            No tasks yet. Create your first task!
          </p>
        ) : (
          tasks.slice(0, 5).map((task) => (
            <div
              key={task._id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              {/* Left side: Task information */}
              <div className="flex-1 min-w-0 border border-gray-300 rounded-xl px-4 py-2 mt-2 ">
                <h3 className="text-lg font-semibold text-gray-800">
                  {task.title}
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  {task.description || "No description"}
                </p>

                {/* Status badge */}
                <span
                  className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold  ${
                    task.status === "completed"
                      ? "bg-green-100 text-green-700"
                      : task.status === "in-progress"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {task.status === "in-progress"
                    ? "In Progress"
                    : task.status === "completed"
                      ? "Completed"
                      : "Pending"}
                </span>
              </div>

              {/* Right side: Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setEditingTask(task)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDeleteTask(task._id)}
                  disabled={deletingTaskId === task._id}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                >
                  {deletingTaskId === task._id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
