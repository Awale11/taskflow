//Bu endpoint, Pusher'dan gelen kanal erişim taleplerini kontrol edecek.

import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { pusher } from "@/lib/pusher";

export async function POST(request: NextRequest) {
  try {
    // 1. Kullanıcının session bilgisini kontrol et
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Pusher'dan gelen bilgileri al
    const formData = await request.formData();

    //socketId: Pusher bağlantısının kimliği.
    const socketId = formData.get("socket_id");
    //channelName: Kullanıcının bağlanmak istediği kanal.
    const channelName = formData.get("channel_name");

    if (
      typeof socketId !== "string" ||
      typeof channelName !== "string"
    ) {
      return NextResponse.json(
        { message: "Invalid request" },
        { status: 400 }
      );
    }

    // 3. Kullanıcının yalnızca kendi kanalına erişmesine izin ver
    const expectedChannel = `private-user-${session.user.id}`;

    if (channelName !== expectedChannel) {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      );
    }

    // 4. Pusher kanalını yetkilendir
    const authorization = pusher.authorizeChannel(
      socketId,
      channelName
    );

    return NextResponse.json(authorization);

  } catch (error) {
    console.error("Pusher authorization error:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}