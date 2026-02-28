import { z } from "zod";
import { checkAuth } from "../browser.js";

export const checkAuthSchema = z.object({});

export async function handleCheckAuth() {
  const result = await checkAuth();
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}
