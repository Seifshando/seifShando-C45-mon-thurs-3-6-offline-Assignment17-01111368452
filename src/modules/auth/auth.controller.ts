import {
  type NextFunction,
  type Request,
  type Response,
  Router,
  type Router as RouterType,
} from "express";
import { successResponse } from "../../common/response";
import * as validators from "./auth.validation";
import authService from "./auth.service";
import { validation } from "../../middleware";
import { IUser } from "../../common/interface";
import { ILoginResponse } from "./auth.entity";
const router: RouterType = Router();

router.post(
  "/login",
  validation(validators.Login),
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response> => {
    const data = await authService.login(req.body, `${req.protocol}://${req.host}`);
    return successResponse<ILoginResponse>({ res, data });
  },
);

router.post(
  "/signup",
  validation(validators.Signup),
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response> => {
    const data = await authService.signup(req.body);
    return successResponse<IUser>({ res, status: 201, data });
  },
);

router.patch(
  "/confirm-email",
  validation(validators.ConfirmEmail),
  async (req, res) => {
    await authService.confirmEmail(req.body);
    return successResponse<IUser>({ res });
  },
);

router.patch(
  "/resend-confirm-email",
  validation(validators.ResendConfirmEmail),
  async (req, res) => {
    await authService.resendEmail(req.body);
    return successResponse<IUser>({ res });
  },
);

router.post("/signup/gmail", async (req, res) => {
  const message = await authService.signupWithGmail(req.body, `${req.protocol}://${req.host}`);
  return successResponse({ res, status: 201, data: { message } });
});

export default router;
