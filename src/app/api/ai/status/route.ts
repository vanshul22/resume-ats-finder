import { connection } from "next/server";
import { aiStatus } from "@/lib/ai/server";

export async function GET() {
  // Read environment variables at request time, not when the app was built.
  await connection();
  return Response.json(aiStatus());
}
