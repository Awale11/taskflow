import { auth } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { pusher } from "@/lib/pusher";
import Task from "@/models/Task";
import { success } from "better-auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

//GET one task (findOne)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { succes: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    //URL'den gelen task ID almak
    const { id } = await params;

    await connectDB();

    //MongoDB sorgusu
    const task = await Task.findOne({
      _id: id,
      userId: session.user.id,
    });

    //control of 404
    if (!task) {
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 },
      );
    }

    //success response
    return NextResponse.json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error("Fetch task error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fecth task" },
      { status: 500 },
    );
  }
}

//PUT:Update Task
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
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

    //Güncellenecek verileri almak ve doğrulamak.
    //Request body'yi oku
    const body = await request.json();

    //Burada frontend'den üç farklı alanın güncellenmesini kabul ediyoruz.
    const { title, description, status } = body;

    //request of empty PUT
    if (
      title === undefined &&
      description === undefined &&
      status === undefined
    ) {
      return NextResponse.json(
        { success: false, message: "No fields provided for update" },
        { status: 400 },
      );
    }

    //PUT için title kontrolü
    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
      return NextResponse.json(
        { success: false, message: "Invalid title" },
        { status: 400 },
      );
    }

    if (typeof title === "string" && title.trim().length > 100) {
      return NextResponse.json(
        { message: "Task title cannot exceed 100 characters." },
        { status: 400 },
      );
    }

    //Description control=Çünkü kullanıcı yanlışlıkla sayı veya başka bir veri gönderebilir.
    if (description !== undefined && typeof description !== "string") {
      return NextResponse.json(
        { success: false, message: "Description must be a string" },
        { status: 400 },
      );
    }

    if (typeof description === "string" && description.length > 500) {
      return NextResponse.json(
        { message: "Description cannot exceed 500 characters." },
        { status: 400 },
      );
    }

    //Status kontrolü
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

    const { id } = await params;

    //MongoDB baglantisi
    await connectDB();

    const updateTask = await Task.findOneAndUpdate(
      {
        _id: id,
        userId: session.user.id,
      },
      //Başlık gönderilmişse güncelleme nesnesine eklenir. Gönderilmemişse mevcut başlık korunur.
      {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        ...(status !== undefined && { status }),
      },
      {
        //Güncellemeden sonraki yeni belgeyi döndürür
        new: true,
        //Mongoose schema doğrulamalarını güncelleme sırasında da çalıştırır.
        runValidators: true,
      },
    );

    //Null kontrolü
    if (!updateTask) {
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 },
      );
    }

    //task-update(pusher)
    try {
      await pusher.trigger(
        `private-user-${session.user.id}`,
        "task-updated",
        updateTask,
      );
    } catch (pusherError) {
      console.error("Pusher task-updated error:", pusherError);
    }

    return NextResponse.json({
      success: true,
      message: "Task updated successfully",
      data: updateTask,
    });
  } catch (error) {
    console.error("Task update error:", error);

    return NextResponse.json(
      { success: false, message: "Failed update task" },
      { status: 500 },
    );
  }
}

//DELETE endpoint
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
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

    const { id } = await params;

    await connectDB();

    const deleteTask = await Task.findOneAndDelete({
      _id: id,
      userId: session.user.id,
    });

    if (!deleteTask) {
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 },
      );
    }

    //task-deleted(pusher)
    try {
      await pusher.trigger(`private-user-${session.user.id}`, "task-deleted", {
        _id: deleteTask._id.toString(),
      });
    } catch (pusherError) {
      console.error("Pusher task-deleted error:", pusherError);
    }

    return NextResponse.json({
      success: true,
      message: "Task deleted successfully",
      data: deleteTask,
    });
  } catch (error) {
    console.error("Task delete error", error);

    return NextResponse.json(
      { success: false, message: "Failed delete task" },
      { status: 500 },
    );
  }
}
