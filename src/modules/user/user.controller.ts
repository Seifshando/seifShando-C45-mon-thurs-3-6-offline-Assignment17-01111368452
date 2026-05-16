import { type NextFunction, type Request, type Response, Router } from "express";
import { successResponse } from "../../common/response";
import { authintecation, authorization } from "../../middleware";
import { endPoint } from "./user.authorization";
import userService from "./user.service";
import { StorageAproachEnum, TypeTokenEnum } from "../../common/enum";
import { cloudFileUpload } from "../../common/utils/multer";

const router = Router();

router.patch("/profile-image", 
authintecation(), 
cloudFileUpload({storageAproach: StorageAproachEnum.Disk}).single("attachment"),
async(req:Request, res:Response, next:NextFunction):Promise<Response>=>{
    // const profileImage = await userService.profileImage(req.file as Express.Multer.File, req.user);
    return successResponse({res, data: req.file})
})
router.get("/profile", authintecation(), authorization(endPoint.profile), async(req:Request, res:Response, next:NextFunction):Promise<Response>=>{
    const profile = await userService.profile(req.user); 
  return successResponse({res, data: profile})
})

router.post(
  "/rotate-token",
  authintecation(TypeTokenEnum.Refresh),
  authorization(endPoint.profile),
  async (req, res) => {
    const credentials = await userService.routate_token(
      req.user,
      req.decoded as { iat: number; jti: string; sub: string},
      `${req.protocol}://${req.host}`,
    );
    return successResponse({
      res,
      data: { ...credentials },
    });
  },
);

router.post("/logout", authintecation(), async (req, res, next) => {
  const status = await userService.Logout(req.body, req.user, req.decoded as { iat: number; jti: string; sub: string},);
  return successResponse({ res, status });
});

export default router