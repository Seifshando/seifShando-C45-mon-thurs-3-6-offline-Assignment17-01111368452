import { NextFunction, Request, Response, Router } from "express";
import { successResponse } from "../../common/response";
import { postService } from "./post.service";
import { IPaginate, IPost } from "../../common/interface";
import { authintecation, validation } from "../../middleware";
import * as validators from "./post.validation";
import { cloudFileUpload } from "../../common/utils/multer";
import { StorageAproachEnum } from "../../common/enum";
import {
  genralPaginationValidation,
  PaginateQuery,
} from "../../common/validation";
import { reactParamsDto, reactQueryDto } from "./post.dto";
import { Types } from "mongoose";
import { commentRouter } from "../comment";

const router = Router();
router.use("/:postId/comment", commentRouter);

router.post(
  "/",
  authintecation(),
  cloudFileUpload({ storageAproach: StorageAproachEnum.Memory }).any(),
  validation(validators.CreatePost),
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response> => {
    const post = await postService.createPost(
      { ...req.body, files: req.files },
      req.user,
    );
    return successResponse<IPost>({ status: 201, res, data: post });
  },
);

router.get(
  "/",
  authintecation(),
  validation(genralPaginationValidation),
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response> => {
    const posts = await postService.getAllPosts(
      req.query as unknown as PaginateQuery,
      req.user,
    );
    return successResponse<IPaginate<IPost>>({ res, data: posts });
  },
);

router.patch(
  "/:postId",
  authintecation(),
  cloudFileUpload({ storageAproach: StorageAproachEnum.Memory }).any(),
  validation(validators.UpdatePost),
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response> => {
    const post = await postService.updatePost(
      req.params.postId as Types.ObjectId | string,
      { ...req.body, files: req.files },
      req.user,
    );
    return successResponse<IPost>({ status: 200, res, data: post });
  },
);

router.patch(
  "/:postId/react",
  authintecation(),
  validation(validators.ReactPost),
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response> => {
    const post = await postService.reactPost(
      req.params as reactParamsDto,
      req.query as unknown as reactQueryDto,
      req.user,
    );
    return successResponse<IPost>({ status: 200, res, data: post });
  },
);

export default router;
