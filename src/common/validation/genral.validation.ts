import { z } from "zod";
import { AvailiabilityEnum } from "../enum";
import { Types } from "mongoose";

export const genralValidationFields = {
  id: z.string().refine(
    (value) => {
      return Types.ObjectId.isValid(value);
    },
    { message: "Invalid objectId" },
  ),
  email: z
    .email()
    .regex(new RegExp("^[\\w]{1,100}@(gmail|yahoo)(.com|.net|.org|.edu)$")),
  password: z
    .string()
    .min(6, { error: "min is 6" })
    .max(250, { error: "max is 250" })
    .regex(new RegExp("^(?=.*[A-Za-z])(?=.*\\d)(?=.*\\W).{6,16}$")),
  FCM: z.string(),
  username: z
    .string({ error: "username is mandatory" })
    .min(2, { error: "min is 2" })
    .max(25, { error: "max is 25" }),
  confirmPassword: z
    .string()
    .min(6, { error: "min is 6" })
    .max(250, { error: "max is 250" }),
  phone: z.string().regex(new RegExp("^(01|\\+201|00201)(0|1|2|5)\\d{8}$")),
  otp: z.string().regex(new RegExp("^\\d{6}$")),

  // gender: z.enum([GenderEnum.Male, GenderEnum.Female], {
  //   error: "gender must be Male or Female",
  // }),

  // post Validation

  content: z.string().min(2).max(250),
  availiability: z.coerce.number().default(AvailiabilityEnum.Public),
  tags: z.array(z.string()),
  file: z.array(z.any()),
  folderId: z.string(),
};

export const genralPaginationValidation = {
  query: z.strictObject({
    page: z.coerce.number().optional().default(0),
    size: z.coerce.number().optional().default(5),
    search: z.string().optional(),
  }),
};

export type PaginateQuery = z.infer<typeof genralPaginationValidation.query>;
