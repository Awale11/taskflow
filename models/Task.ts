
// models: Mongoose modellerimizi tutar.

import mongoose, { Schema, Model } from "mongoose";

interface ITask {
    title: string;
    description: string;
    status: 'pending' | 'in-progress' | 'completed';
    userId: string;
}

const taskSchema = new Schema<ITask> (
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
         description: {
            type: String,
            default: ''
         },
         status: {
            type: String,
            enum: ['pending', 'in-progress', 'completed'],
            default: 'pending'
         },
         //basic relationship =user-task
         userId: {
            type: String,
            required: true
         }
    },
    {
        timestamps: true
    }
)

const Task: Model<ITask>= 
//Next.js geliştirme ortamında dosyalar tekrar yüklenebilir. Bu kontrol, aynı modelin tekrar oluşturulmasından kaynaklanan OverwriteModelError hatasını önler.
mongoose.models.Task || mongoose.model<ITask>('Task', taskSchema);

export default Task;