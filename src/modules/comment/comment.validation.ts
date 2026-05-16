import { z } from "zod";
import { genralValidationFields } from "../../common/validation";
import { Types } from "mongoose";

export const CreateComment = {
  params: z.strictObject({
    postId: genralValidationFields.id,
  }),
  body: z
    .strictObject({
      content: genralValidationFields.content.optional(),
      tags: genralValidationFields.tags.optional(),
      file: genralValidationFields.file.optional(),
      commentId: genralValidationFields.id.optional(),
      files: z.any().optional(),
    })
    .superRefine((args, ctx) => {
      if (!args.file && !args.content) {
        ctx.addIssue({
          code: "custom",
          path: ["content"],
          message: "Content is required",
        });
      }
      if (args.tags?.length) {
        const uniqueTags = [...new Set(args.tags)]; // new Set output just unique things

        if (uniqueTags.length != args.tags?.length) {
          ctx.addIssue({
            code: "custom",
            path: ["tags"],
            message: "Dublicated tag",
          });
        }

        for (const tag of args.tags) {
          if (!Types.ObjectId.isValid(tag)) {
            ctx.addIssue({
              code: "custom",
              path: ["tags"],
              message: `Invalid objectId ${tag}`,
            });
          }
        }
      }
    }),
};

export const ReplyComment = {
  params: CreateComment.params.safeExtend({
    commentId: genralValidationFields.id,
  }),
  body: CreateComment.body,
};
