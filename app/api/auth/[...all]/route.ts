import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

//toNextJsHandler: Better Auth ile Next.js API Route sistemini birbirine bağlıyor.
export const { GET, POST } = toNextJsHandler(auth);
//GET ve POST: Better Auth'ın gelen HTTP isteklerini karşılamasını sağlıyor.