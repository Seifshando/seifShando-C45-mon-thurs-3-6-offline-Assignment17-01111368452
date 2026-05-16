import { HydratedDocument, PopulateOptions, Types } from "mongoose";
import {
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "../../common/exceptions";
import { IPaginate, IPost, IUser, UpdateData } from "../../common/interface";
import {
  notificationService,
  NotificationService,
} from "../../common/services";
import {
  redisService,
  RedisService,
} from "../../common/services/redis.service";
import { PostRepo, UserRepo } from "../../DB/repository";
import {
  postDto,
  reactParamsDto,
  reactQueryDto,
  updatePostBodyDto,
} from "./post.dto";
import { AvailiabilityEnum } from "../../common/enum";
import { PaginateQuery } from "../../common/validation";
import { getAvailiability } from "../../common/utils";

export class PostService {
  private populate: PopulateOptions[] = [
    {
      path: "Comments",
      populate: [{ path: "Replies", populate: [{ path: "Replies" }] }],
    },
    { path: "likes" },
    { path: "createdBy" },
    { path: "updatedBy" },
    { path: "tags" },
  ];
  private readonly postRepo: PostRepo;
  private readonly userRepo: UserRepo;
  private readonly redis: RedisService;
  private readonly notification: NotificationService;

  constructor() {
    this.postRepo = new PostRepo();
    this.userRepo = new UserRepo();
    this.notification = notificationService;
    this.redis = redisService;
  }

  async createPost(
    { availiability, content, file, tags }: postDto,
    user: HydratedDocument<IUser>,
  ): Promise<IPost> {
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

    // const folderId = `post/${randomUUID()}`

    interface PostData {
      // folderId?: string;
      content?: string;
      // attachments?: string[];
      availiability: AvailiabilityEnum;
      tags?: IUser[] | Types.ObjectId[];

      createdBy: IUser | Types.ObjectId;
    }
    const postData: PostData = {
      // folderId: folderId,
      availiability: availiability,
      content: content as string,
      createdBy: user._id,
    };
    if (mentions.length > 0) {
      postData.tags = mentions;
    }
    const post = await this.postRepo.createOne({
      data: postData as IPost,
    });
    if (!post) {
      throw new BadRequestException("Fail to create post");
    }

    if (FcmTokens.length) {
      await this.notification.sendNotifications({
        tokens: FcmTokens,
        data: {
          title: "Post notification",
          body: JSON.stringify({
            message: `${user.username} has mentioned you in a post`,
            postId: post._id,
          }),
        },
      });
    }

    return post;
  }

  async getAllPosts(
    { page, size, search }: PaginateQuery,
    user: HydratedDocument<IUser>,
  ): Promise<IPaginate<IPost>> {
    const posts = await this.postRepo.pagination({
      filter: {
        $or: getAvailiability(user),
        ...(search?.length
          ? { content: { $regex: search, $options: "i" } }
          : {}),
      },
      page,
      size,
      options: {
        populate: this.populate,
      },
    });
    if (!posts) {
      throw new NotFoundException("No posts found");
    }

    return posts;
  }

  async reactPost(
    { postId }: reactParamsDto,
    { react }: reactQueryDto,
    user: HydratedDocument<IUser>,
  ): Promise<IPost> {
    const post = await this.postRepo.findOneAndUpdate({
      filter: {
        _id: postId,
        $or: getAvailiability(user),
      },
      update: {
        ...(Number(react) > 0
          ? { $addToSet: { likes: user._id } }
          : { $pull: { likes: user._id } }),
      },
      populate: this.populate,
    });
    if (!post) {
      throw new NotFoundException("Post not found");
    }

    return post;
  }

  async updatePost(
    postId: string | Types.ObjectId,
    {
      availiability,
      content,
      file,
      tags,
      removeFiles,
      removeTags,
    }: updatePostBodyDto,
    user: HydratedDocument<IUser>,
  ): Promise<IPost> {
    const post = await this.postRepo.findOne({
      filter: { _id: postId },
    });

    if (!post) {
      throw new NotFoundException("Post not found");
    }

    if (post.createdBy.toString() !== user._id.toString()) {
      throw new ForbiddenException("You can only update your own posts");
    }

    const mentions: Types.ObjectId[] = [];
    const FcmTokens: string[] = [];

    if (tags && tags.length > 0) {
      const mentionedAccounts = await this.userRepo.find({
        filter: { _id: { $in: tags } },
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
      await this.notification.sendNotifications({
        tokens: FcmTokens,
        data: {
          title: "Post notificcation",
          body: JSON.stringify({
            message: `${user.username} has updated a post that mentioned you`,
            postId: post._id,
          }),
        },
      });
    }

    const updateData: UpdateData = {
      updatedBy: user._id,
    };

    if (content !== undefined) {
      updateData.content = content;
    }

    if (availiability !== undefined) {
      updateData.availiability = availiability;
    }

    if (mentions.length > 0) {
      updateData.tags = mentions;
    } else if (tags !== undefined && tags.length === 0) {
      updateData.tags = [];
    }

    const updatedPost = await this.postRepo.findOneAndUpdate({
      filter: { _id: postId, createdBy: user._id },
      update: {
        ...updateData,
        ...(removeFiles?.length
          ? { $pull: { attachments: { $in: removeFiles } } }
          : {}),
      },
    });

    if (!updatedPost) {
      throw new BadRequestException("Fail to update post");
    }

    if (FcmTokens.length) {
      await this.notification.sendNotifications({
        tokens: FcmTokens,
        data: {
          title: "Post notification",
          body: JSON.stringify({
            message: `${user.username} has updated a post that mentioned you`,
            postId: updatedPost._id,
          }),
        },
      });
    }

    return updatedPost.toJSON();
  }
}

export const postService = new PostService();
