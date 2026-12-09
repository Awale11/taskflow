"use client";

interface Task {
  _id: string;
  title: string;
  description: string;
  status: "pending" | "in-progress" | "completed";
}

interface TaskFormProps {
    onTaskCreated: (newTask: Task)=> void;
}

import React, { useState } from "react";

export default function TaskForm({ onTaskCreated}: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [status, setStatus] = useState("pending");

  const handleForm = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    //Title validation
    const trimmedTitle = title.trim();
    if(!trimmedTitle) {
        setError('Task title is required.')
        return;
    }

    if(trimmedTitle.length > 100) {
        setError('Task title connot exceed 100 charackters.')
        return;
    }

    //Description validation
    if(description.length > 500) {
        setError('Description connot exceed 500 characters.')
        return;
    }

    //Status validation
    if(!['pending', 'in-progress', 'completed'].includes(status)) {
        setError('Invalid task status')
    }

    setLoading(true);

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmedTitle,
          description: description.trim(),
          status,
        }),
      });

      const data = await response.json();

      //HTTP durum kodunu kontrol ediyoruz(201,400,401,500)
      if (!response.ok) {
        setError(data.message || "Something went wrong");
        return;
      }

      //Burada data.data, API'nin MongoDB'de oluşturduğu yeni görevdir.
      onTaskCreated(data.data);

      setSuccess("Task Created Successfully!");

      //form basarili oldugunda bunlari sifirla
      setTitle("");
      setDescription("");
      setStatus("pending");
    } catch (error) {
      console.error("Create task error:", error);
      setError("Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-gray-50 p-6 rounded-xl shaddow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Create New Task</h2>

      <form onSubmit={handleForm} className="space-y-4">
        <div>
          <label className="block text-md font-medium text-gray-700 mb-2">
            Title
          </label>
          <input
            type="text"
            name="title"
            value={title}
            required
            maxLength={100}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title..."
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-md font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={description}
            maxLength={500}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter task description..."
            rows={4}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <div>
          <label className="block text-m font-medium text-gray-700 mb-2">
            Status
          </label>

          <select
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Loading and messages */}
        {error && <p className="text-m text-red-600">{error}</p>}

        {success && <p className="text-m text-green-600">{success}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50"
        >
          Create Task
        </button>
      </form>
    </div>
  );
}
