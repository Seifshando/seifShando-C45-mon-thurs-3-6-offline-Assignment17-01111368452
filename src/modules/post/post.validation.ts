import { z } from "zod";
import { genralValidationFields } from "../../common/validation";
import { Types } from "mongoose";

export const CreatePost = {
  body: z
    .strictObject({
      content: genralValidationFields.content.optional(),
      tags: genralValidationFields.tags.optional(),
      availiability: genralValidationFields.availiability,
      file: genralValidationFields.file.optional(),
      // folderId: genralValidationFields.folderId,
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

export const UpdatePost = {
  params: z.strictObject({
    postId: genralValidationFields.id,
  }),
  body: z
    .strictObject({
      content: genralValidationFields.content.optional(),
      tags: genralValidationFields.tags.optional(),
      availiability: genralValidationFields.availiability,
      removeFiles: z.array(z.string()).optional(),
      removeTags: z.array(z.string()).optional(),
      file: genralValidationFields.file.optional(),
      // folderId: genralValidationFields.folderId,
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
      // if (!args.removeFiles?.length && !args.file?.length && !args.content) {
      //   ctx.addIssue({
      //     code: "custom",
      //     path: ["content"],
      //     message: "connot update empty post",
      //   });
      // }
      if (args.tags?.length) {
        const uniqueTags = [...new Set(args.tags)]; // new Set output just unique things

        if (uniqueTags.length != args.tags?.length) {
          ctx.addIssue({
            code: "custom",
            path: ["tags"],
            message: "Dublicated tag",
          });
        }
      }
    }),
};

export const ReactPost = {
  params: z.strictObject({
    postId: genralValidationFields.id,
  }),
  query: z.strictObject({
    react: z.coerce.number(),
  }),
};

export const GQLReactPost = z.strictObject({
  postId: genralValidationFields.id,
  react: z.coerce.number(),
});