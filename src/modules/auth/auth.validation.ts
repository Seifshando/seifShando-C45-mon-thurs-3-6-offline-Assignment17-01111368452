import z from "zod";
import { genralValidationFields } from "../../common/validation";

export const Login = {
  body: z.strictObject({
    email: genralValidationFields.email,
    password: genralValidationFields.password,
    FCM: genralValidationFields.FCM.optional(),
  }),
};
export const Signup = {
  body: Login.body
    .safeExtend({
      username: genralValidationFields.username,
      phone: genralValidationFields.phone.optional(),
      confirmPassword: genralValidationFields.confirmPassword,
      // gender: genralValidationFields.gender.optional(),
    })
    .refine(
      (data) => {
        return data.password === data.confirmPassword;
      },
      {
        error: "password & confirmPassword not match",
        path: ["confirmPassword"],
      },
    ),
  // params: z.strictObject({
  //   id: genralValidationFields.id
  // })
};

export const ResendConfirmEmail = {
  body: z.strictObject({
    email: genralValidationFields.email,
  }),
};

export const ConfirmEmail = {
  body: ResendConfirmEmail.body.safeExtend({
    otp: genralValidationFields.otp.optional(),
  }),
};
