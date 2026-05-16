import { z } from "zod";
import { CreateComment, ReplyComment } from "./comment.validation";

export type commentBodyDto = z.infer<typeof CreateComment.body>;
export type commentParamsDto = z.infer<typeof CreateComment.params>;

export type replyCommentParamsDto = z.infer<typeof ReplyComment.params>;
