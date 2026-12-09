"use client";
import React, { useCallback, useEffect, useState } from "react";
import DashboardStats from "./DashboardStats";
import TaskList from "../TaskList";
import TaskForm from "../TaskForm";
import { pusherClient } from "@/lib/pusher-client";
import DashboardSidebar from "./DashboardSidebar";

interface Task {
  _id: string;
  title: string;
  description: string;
  status: "pending" | "in-progress" | "completed";
}

interface DashboardContentProps {
  userName: string;
  //for private channel(pusher)
  userId: string;
}

export default function DashboardContent({
  userName,
  userId,
}: DashboardContentProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  //for task create model window
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeView, setActiveView] = useState<"dashboard" | "tasks">(
    "dashboard",
  );

  //Pusher bağlantı durumu
  const [connectionStatus, setConnectionStatus] = useState("connecting");

  const handleTaskUpdated = (updatedTask: Task) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task._id === updatedTask._id ? updatedTask : task,
      ),
    );
  };

  const handleTaskDeleted = (taskId: string) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task._id !== taskId));
  };

  //Görevleri yeniden yükleyebilen bir fonksiyon(pusher baglantisi koptugunda)
  const fetchTasks = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/tasks");

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch tasks");
      }
      setTasks(data.data);
    } catch (error) {
      console.error("Fetch tasks error:", error);
      setError("Could not load tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleTaskCreated = (newTask: Task) => {
    setTasks((prevTasks) => {
      //duplicate controle/ .some()gorev listesini konrole ediyor
      const alreadyExists = prevTasks.some(
        (task) => String(task._id) === String(newTask._id),
      );

      if (alreadyExists) {
        return prevTasks;
      }

      return [newTask, ...prevTasks];
    });
  };

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  //for private channel(pusher)event for task-created
  useEffect(() => {
    //Pusher baglanti durumu dinleme
    const handleConnectionChange = (states: {
      previous: string;
      current: string;
    }) => {
      console.log(`Pusher connection: ${states.previous} -> ${states.current}`);

      //pusher baglanti durumu
      setConnectionStatus(states.current);

      if (states.current === "connected" && states.previous !== "connected") {
        console.log("Pusher reconnected. Refreshing tasks...");
        fetchTasks();
      }
    };
    //starting listening stuation of connection
    pusherClient.connection.bind("state_change", handleConnectionChange);

    const channel = pusherClient.subscribe(`private-user-${userId}`);

    //Event dinleme
    channel.bind("task-created", (newTask: Task) => {
      setTasks((prevTasks) => {
        const alreadyExists = prevTasks.some(
          (task) => String(task._id) === String(newTask._id),
        );

        if (alreadyExists) {
          return prevTasks;
        }

        return [newTask, ...prevTasks];
      });
    });
    //task-updated listener
    channel.bind("task-updated", (updatedTask: Task) => {
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          String(task._id) === String(updatedTask._id) ? updatedTask : task,
        ),
      );
    });

    //task-deleted listener
    channel.bind("task-deleted", (deletedTask: { _id: string }) => {
      setTasks((prevTasks) =>
        prevTasks.filter(
          (task) => String(task._id) !== String(deletedTask._id),
        ),
      );
    });
    //bind: Event listener'ı başlatır.
    //unbind: Event listener'ı temizler.

    return () => {
      //Cleanup= Böylece component kaldırıldığında üç event listener da temizlenir.
      channel.unbind("task-created");
      channel.unbind("task-updated");
      channel.unbind("task-deleted");

      pusherClient.connection.unbind("state_change", handleConnectionChange);

      pusherClient.unsubscribe(`private-user-${userId}`);
    };
  }, [userId, fetchTasks]);

  return (
    <div className="flex">
      <DashboardSidebar
        activeView={activeView}
        onNavigate={setActiveView}
        onCreateTask={() => setIsModalOpen(true)}
      />

      <div className="flex-1 p-6 md:p-10">
        {loading ? (
          <p className="text-gray-500">Loading tasks...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-800">
                  Welcome back, {userName}!
                </h2>

                <p className="text-gray-500 mt-2">
                  Here is what is happening with your tasks today.
                </p>
              </div>

              {/* Pusher baglanti durumu */}
              <div className="flex items-center gap-2 mt-3">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    connectionStatus === "connected"
                      ? "bg-green-500"
                      : connectionStatus === "connecting"
                        ? "bg-yellow-500"
                        : "bg-red-500"
                  }`}
                />

                <span className="text-sm text-gray-500">
                  {connectionStatus === "connected"
                    ? "Live updates connected"
                    : connectionStatus === "connecting"
                      ? "Connecting to live updates..."
                      : "Live updates disconnected"}
                </span>
              </div>

              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700 transition font-medium cursor-pointer"
              >
                + Create Task
              </button>
            </div>
            {activeView === "dashboard" ? (
              <>
                <DashboardStats tasks={tasks} />
                <TaskList
                  tasks={tasks.slice(0, 5)}
                  onTaskUpdated={handleTaskUpdated}
                  onTaskDeleted={handleTaskDeleted}
                />
              </>
            ) : (
              <>
                <TaskList
                  tasks={tasks}
                  onTaskUpdated={handleTaskUpdated}
                  onTaskDeleted={handleTaskDeleted}
                />
              </>
            )}
            {/* <DashboardStats tasks={tasks} />
          <TaskList
            tasks={tasks}
            onTaskUpdated={handleTaskUpdated}
            onTaskDeleted={handleTaskDeleted}
          /> */}
          </>
        )}

        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6 relative">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  Create New Task
                </h2>

                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-500 hover:text-gray-800 text-2xl cursor-pointer"
                >
                  &times;
                </button>
              </div>

              {/* Task Form */}
              <TaskForm
                onTaskCreated={(newTask) => {
                  handleTaskCreated(newTask);
                  setIsModalOpen(false);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
