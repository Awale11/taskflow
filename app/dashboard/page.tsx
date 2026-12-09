import { auth } from "@/lib/auth";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";
import LogoutButton from "../components/LogoutButton";
import DashboardContent from "../components/dashboard/DashboardContent";

export default async function DashboardPage() {
  //Better Auth, isteğin başlıklarındaki session bilgilerini kontrol eder.
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }
  return (
    <div className="min-h-screen bg-gray-50">
        
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 ">TaskFlow</h1>

        <div className="flex items-center gap-4">
          <p className="text-sm text-gray-600">{session.user.name}</p>

          {/* for logout button */}
          <LogoutButton />
        </div>
      </header>

      {/* Main Layout */}

      <div className="flex">
        {/* Sidebar */}
        {/* <aside className="hidden md:block w-64 min-h-screen bg-white border-r border-gray-200 p-6">
          <nav className="space-y-3">
            <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-lg font-medium">
              Dashboard
            </div>

            <div className="text-gray-600 px-4 py-3">My Tasks</div>

            <div className="text-gray-600 px-4 py-3">Sittings</div>
          </nav>
        </aside> */}

        {/* Dashboard Content */}
        <main className="flex-1 p-6 md:p-10">
          {/* <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800">
              Welcome Back, {session.user.name}!
            </h2>

            <p className="text-gray-500 mt-2">
              Here's what's happening with your tasks today.
            </p>
          </div> */}

         <DashboardContent 
         userName={session.user.name} 
         userId={session.user.id}
         />
        </main>
      </div>
    </div>
  );
}
