import { z } from "zod";

export const messageSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Message can't be empty")
    .max(4000, "That message is too long"),
});

export type MessageFormValues = z.infer<typeof messageSchema>;
