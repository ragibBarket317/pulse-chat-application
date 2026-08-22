import { z } from "zod";

export const loginSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "Enter your phone number")
    .regex(
      /^\+?[1-9]\d{7,14}$/,
      "Enter a valid phone number, e.g. +15551234567",
    ),
  name: z
    .string()
    .trim()
    .min(2, "Your name needs at least 2 characters")
    .max(60, "Keep your name under 60 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
