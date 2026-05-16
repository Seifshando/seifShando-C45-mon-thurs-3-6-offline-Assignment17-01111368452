import { NextFunction, Request, Response, Router } from "express";
import { successResponse } from "../../common/response";
import { commentService } from "./comment.service";
import { authintecation, validation } from "../../middleware";
import * as validators from "./comment.validation";
import { cloudFileUpload } from "../../common/utils/multer";
import { StorageAproachEnum } from "../../common/enum";
import { IComment } from "../../common/interface/comment.interface";
import { commentParamsDto, replyCommentParamsDto } from "./comment.dto";

const router = Router({mergeParams: true});

router.post(
  "/",
  authintecation(),
  cloudFileUpload({ storageAproach: StorageAproachEnum.Memory }).any(),
  validation(validators.CreateComment),
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response> => {
    const comment = await commentService.createComment(
      req.params as commentParamsDto,
      { ...req.body, files: req.files },
      req.user,
    );
    return successResponse<IComment>({ status: 201, res, data: comment });
  },
);

router.post(
  "/:commentId/reply",
  authintecation(),
  cloudFileUpload({ storageAproach: StorageAproachEnum.Memory }).any(),
  validation(validators.ReplyComment),
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response> => {
    const comment = await commentService.replyComment(
      req.params as replyCommentParamsDto,
      { ...req.body, files: req.files },
      req.user,
    );
    return successResponse<IComment>({ status: 201, res, data: comment });
  },
);

export default router;
