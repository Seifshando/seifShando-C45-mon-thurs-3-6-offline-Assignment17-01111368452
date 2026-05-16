import { HydratedDocument, Types } from "mongoose";
import {
  BadRequestException,
  NotFoundException,
} from "../../common/exceptions";
import { IUser } from "../../common/interface";
import {
  notificationService,
  NotificationService,
} from "../../common/services";
import {
  redisService,
  RedisService,
} from "../../common/services/redis.service";
import { CommentRepo, PostRepo, UserRepo } from "../../DB/repository";
import {
  commentBodyDto,
  commentParamsDto,
  replyCommentParamsDto,
} from "./comment.dto";
import {
  CommentData,
  IComment,
} from "../../common/interface/comment.interface";
import { getAvailiability } from "../../common/utils";

export class CommentService {
  private readonly postRepo: PostRepo;
  private readonly commentRepo: CommentRepo;
  private readonly userRepo: UserRepo;
  private readonly redis: RedisService;
  private readonly notification: NotificationService;

  constructor() {
    this.commentRepo = new CommentRepo();
    this.postRepo = new PostRepo();
    this.userRepo = new UserRepo();
    this.notification = notificationService;
    this.redis = redisService;
  }

  async createComment(
    { postId }: commentParamsDto,
    { content, file, tags }: commentBodyDto,
    user: HydratedDocument<IUser>,
  ): Promise<IComment> {
    const post = await this.postRepo.findOne({
      filter: {
        _id: postId,
        $or: getAvailiability(user),
      },
    });
    if (!post) {
      throw new NotFoundException("Post not found");
    }

    const mentions: Types.ObjectId[] = [];
    const FcmTokens: string[] = [];
    if (tags && tags.length > 0) {
      const mentionedAccounts = await this.userRepo.find({
        filter: { $in: tags },
      });
      if (mentionedAccounts?.length != tags?.length) {
        throw new NotFoundException(
          "Fail to find some or all mentioned Accounts",
        );
      }

      for (const tag of tags) {
        mentions.push(Types.ObjectId.createFromHexString(tag));
        ((await this.redis.getFcms(tag)) || []).map((token) =>
          FcmTokens.push(token),
        );
      }
    }
    // const folderId = post.folderId

    const commentData: CommentData = {
      postId,
      content: content as string,
      createdBy: user._id,
    };

    if (mentions.length > 0) {
      commentData.tags = mentions;
    }

    const comment = await this.commentRepo.createOne({
      data: commentData,
    });

    if (!comment) {
      throw new BadRequestException("Fail to create comment");
    }

    // الإشعارات
    if (FcmTokens.length) {
      await this.notification.sendNotifications({
        tokens: FcmTokens,
        data: {
          title: "New Comment Mention",
          body: JSON.stringify({
            message: `${user.username} mentioned you in a comment`,
            postId, // بنبعت الـ postId عشان لما المستخدم يدوس على النوتيفيكيشن يفتح البوست
          }),
        },
      });
    }

    return comment;
  }

  async replyComment(
    { postId, commentId }: replyCommentParamsDto,
    { content, file, tags }: commentBodyDto,
    user: HydratedDocument<IUser>,
  ): Promise<IComment> {
    const comment = await this.commentRepo.findOne({
      filter: {
        _id: commentId,
        postId,
      },
      options: {
        populate: [
          {
            path: "postId",
            match: {
              $or: getAvailiability(user),
            },
          },
        ],

      },
    });
    if (!comment) {
      throw new NotFoundException("comment not found");
    }

    const mentions: Types.ObjectId[] = [];
    const FcmTokens: string[] = [];
    if (tags && tags.length > 0) {
      const mentionedAccounts = await this.userRepo.find({
        filter: { $in: tags },
      });
      if (mentionedAccounts?.length != tags?.length) {
        throw new NotFoundException(
          "Fail to find some or all mentioned Accounts",
        );
      }

      for (const tag of tags) {
        mentions.push(Types.ObjectId.createFromHexString(tag));
        ((await this.redis.getFcms(tag)) || []).map((token) =>
          FcmTokens.push(token),
        );
      }
    }
    // const folderId = post.folderId

    const commentData: CommentData = {
      postId,
      commentId,
      content: content as string,
      createdBy: user._id,
    };

    if (mentions.length > 0) {
      commentData.tags = mentions;
    }

    const reply = await this.commentRepo.createOne({
      data: commentData,
    });

    if (!reply) {
      throw new BadRequestException(
        "you are not allowed to reply on this comment",
      );
    }

    // الإشعارات
    if (FcmTokens.length) {
      await this.notification.sendNotifications({
        tokens: FcmTokens,
        data: {
          title: "New Comment Mention",
          body: JSON.stringify({
            message: `${user.username} mentioned you in a comment`,
            postId,
            commentId: comment._id, 
            replyId: reply._id 
          }),
        },
      });
    }

    return reply;
  }
}

export const commentService = new CommentService();
