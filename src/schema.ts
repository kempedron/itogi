import { z } from "zod";
export const limit = 30000;
export const input = z.object({ text: z.string().max(limit).trim().min(1) });
const nonempty = z.string().trim().min(1);
export const output = z.object({
  summary: nonempty,
  tasks: z.array(
    z.object({
      title: nonempty,
      quote: nonempty.nullish().transform((value) => value ?? null),
      assignee: nonempty.nullable(),
      deadline: nonempty.nullable(),
    }),
  ),
});
export type Result = z.infer<typeof output>;
