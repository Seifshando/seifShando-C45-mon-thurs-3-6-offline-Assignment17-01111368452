import type { NextFunction, Request, Response } from "express";
import { BadRequestException, GQLErrorException } from "../common/exceptions";
import { ZodError, ZodType } from "zod";

type keyRegType = keyof Request;
type SchemaType = Partial<Record<keyRegType, ZodType>>;
type IssuesType = Array<{
  key: keyRegType;
  issues: Array<{
    message: string;
    path: (symbol | string | number | null | undefined)[];
  }>;
}>;

// Another way to right a type

// type IssuesType = {
//   key: keyRegType;
//   issues: {
//     message: string;
//     path: (symbol | string | number | null | undefined)[];
//   }[];
// }[];

export const validation = (schema: SchemaType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const issues: IssuesType = [];
    for (const key of Object.keys(schema) as keyRegType[]) {
      if (!schema[key]) continue;
      if (req.file) {
        req.body.file = req.file;
      }
      if (req.files) {
        req.body.files = req.files;
      }
      if (req.body && req.body.tags && !Array.isArray(req.body.tags)) {
        req.body.tags = [req.body.tags];
      }
      const validationResult = schema[key].safeParse(req[key]);
      const error = validationResult.error as ZodError;
      if (!validationResult.success) {
        issues.push({
          key,
          issues: error.issues.map((issue) => {
            return { path: issue.path, message: issue.message };
          }),
        });
      }
      if (issues.length) {
        throw new BadRequestException("Validation error", { issues });
      }
    }

    next();
  };
};

export const GQLValidation = async <T>(schema: ZodType, args: T) => {
  const validationResult = schema.safeParse(args);
  if (!validationResult.success) {
    throw GQLErrorException(
      new BadRequestException("Validation error", {
        issues: validationResult.error.issues.map((issue) => {
          return { path: issue.path, message: issue.message };
        }),
      }),
    );
  }
};
