import React from 'react'

interface Task {
  _id: string;
  title: string;
  description: string;
  status: "pending" | "in-progress" | "completed";
}

interface DashboardStatsProps {
    tasks: Task[];
}

export default function DashboardStats({tasks,} : DashboardStatsProps) {

    const totalTasks = tasks.length;

    const pendingTasks = tasks.filter(
        (task)=> task.status === 'pending'
    ).length;

    const inProgressTasks = tasks.filter(
        (task)=> task.status === 'in-progress'
    ).length;

    const completedTasks = tasks.filter(
        (task)=> task.status === 'completed'
    ).length;


  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8'>

        {/* Total Tasks */}
        <div className='bg-white p-6 rounded-xl shadow-sm border border-gray-100'>
            <p className='text-sm text-gray-500 font-medium'>
                Total Tasks
            </p>
            <h3 className='text-3xl font-bold text-gray-800 mt-2'>
                {totalTasks}
            </h3>
            <p className='text-xs text-gray-400 mt-2'>
                All your tasks
            </p>
        </div>

        {/* Pending */}
        <div className='bg-white p-6 rounded-xl shadow-sm border border-gray-100'>
            <p className='text-sm text-gray-500 font-medium'>
                Pending
            </p>
            <h3 className='text-3xl font-bold text-yellow-600 mt-2'>
                {pendingTasks}
            </h3>
            <p className='text-xs text-gray-400 mt-2'>
                Waiting to be started
            </p>
        </div>

        {/* In Progress */}
        <div className='bg-white p-6 rounded-xl shadow-sm border border-gray-100'>
            <p className='text-sm text-gray-500 font-medium'>
                In Progress
            </p>
            <h3 className='text-3xl font-bold text-blue-600 mt-2'>
                {inProgressTasks}
            </h3>
            <p className='text-xs text-gray-400 mt-2'>
                Currently working on
            </p>
        </div>
        {/* Completed */}
        <div className='bg-white p-6 rounded-xl shadow-sm border border-gray-100'>
            <p className='text-sm text-gray-500 font-medium'>
                Completed
            </p>
            <h3 className='text-3xl font-bold text-green-600 mt-2'>
                {completedTasks}
            </h3>
            <p className='text-xs text-gray-400 mt-2'>
                Successfully finished
            </p>
        </div>
    </div>
  )
}
