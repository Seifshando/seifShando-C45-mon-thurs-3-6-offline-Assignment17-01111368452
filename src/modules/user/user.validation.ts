import {z} from "zod";

export const GQLProfile = z.strictObject({
    search: z.string().min(2).max(250).optional()
})