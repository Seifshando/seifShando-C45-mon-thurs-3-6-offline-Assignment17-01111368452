import { z } from "zod";
import {
  ConfirmEmail,
  Login,
  Signup,
  ResendConfirmEmail,
} from "./auth.validation";

export type LoginDto = z.infer<typeof Login.body>;

export type SignupDto = z.infer<typeof Signup.body>;

export type ConfirmEmailDto = z.infer<typeof ConfirmEmail.body>;

export type ResendConfirmEmailDto = z.infer<typeof ResendConfirmEmail.body>;
