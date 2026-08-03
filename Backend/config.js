import dotenv from "dotenv";
dotenv.config();

export const PORT = process.env.PORT || 8000;

export const mongoURL =
  process.env.MONGO_URL ||
  "mongodb+srv://amirchoudharyb09:Am%4017092003@cluster0.j07nabs.mongodb.net/lostandfound?retryWrites=true&w=majority&appName=Cluster0";
