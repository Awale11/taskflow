import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";

//MongoDB'nin resmi Node.js sürücüsüyle bağlantı istemcisi oluşturuyoruz.
const client = new MongoClient(process.env.MONGODB_URI!);

//Better Auth'ın kullanacağı veritabanını belirliyoruz.
const db = client.db('taskflow');

//Better Auth'a MongoDB kullanmasını söylüyoruz.
export const auth = betterAuth({
    database: mongodbAdapter(db, {
        client
    }),

    trustedOrigins: [
        'http://localhost:3000',
        'https://taskflow-awale12.vercel.app'
    ],

    //email ve şifreyle kayıt ve giriş sistemini etkinleştiriyoruz.
    emailAndPassword: {
        enabled: true
    },
})