import { z } from "zod";
import { CreatePost, GQLReactPost, ReactPost, UpdatePost } from "./post.validation";

export type postDto = z.infer<typeof CreatePost.body>;

export type updatePostBodyDto = z.infer<typeof UpdatePost.body>;
export type updatePostParamsDto = z.infer<typeof UpdatePost.params>;

export type reactQueryDto = z.infer<typeof ReactPost.query>;
export type reactParamsDto = z.infer<typeof ReactPost.params>;

export type reactOnPostGQLDto = z.infer<typeof GQLReactPost>;
