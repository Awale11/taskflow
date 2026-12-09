import { auth } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { pusher } from "@/lib/pusher";
import Task from "@/models/Task";
import { success } from "better-auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

//GET endpoint
export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }
    //Neden connectDB() session kontrolünden sonra?.
    //Çünkü giriş yapmamış bir kullanıcıya veritabanı bağlantısı açmamıza gerek yok.
    await connectDB();

    ////user başka bir kullanıcının görevlerini göremez.
    const tasks = await Task.find({
      userId: session.user.id,
    }).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    console.error("GET tasks error:", error);

    return NextResponse.json(
      { success: false, message: "internal server error" },
      { status: 500 },
    );
  }
}

//POST endpoint
export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    //request.json() frontend'den gönderilen JSON verisini okur.
    const body = await request.json();

    const { title, description, status } = body;

    // control of title
    if (typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { success: false, message: "Title is required" },
        { status: 400 },
      );
    }

    if (title.trim().length > 100) {
      return NextResponse.json(
        { message: "Task title connot exceed 100 characters." },
        { status: 400 },
      );
    }

    //control of description
    if (description !== undefined && typeof description !== "string") {
      return NextResponse.json(
        { message: "Description must be a string." },
        { status: 400 },
      );
    }

    if (description && description.length > 500) {
      return NextResponse.json(
        { message: "Description cannot exceed 500 characters." },
        { status: 400 },
      );
    }

    const validStatuses = ["pending", "in-progress", "completed"];

    if (
      status !== undefined &&
      (typeof status !== "string" || !validStatuses.includes(status))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid task status" },
        { status: 400 },
      );
    }

    //veritabani baglantisi
    await connectDB();

    const newTask = await Task.create({
      title: title.trim(),
      description: typeof description === "string" ? description : "",
      status: status ?? "pending",
      userId: session.user.id,
    });

    //pusher event
    try {
      await pusher.trigger(
        //Her kullanıcıya özel bir kanal belirliyoruz.
        `private-user-${session.user.id}`,
        "task-created",
        newTask,
      );
    } catch (pusherError) {
      console.log("Pusher task-created error:", pusherError);
    }

    //return the created task as response
    return NextResponse.json(
      {
        success: true,
        message: "Task created successfully!",
        data: newTask,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Task creation error:", error);
    return NextResponse.json(
      { success: false, message: "Task creation failed" },
      { status: 500 },
    );
  }
}

////title: Başlığın başındaki ve sonundaki boşlukları temizliyoruz.
// description: Açıklama metin değilse boş metin kullanıyoruz.
// status: Yeni görevlerin başlangıç durumu pending.
// userId: Görevi oturum açmış kullanıcıya bağlıyoruz.
