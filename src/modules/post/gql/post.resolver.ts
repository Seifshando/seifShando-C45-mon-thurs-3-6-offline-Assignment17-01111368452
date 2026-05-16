import { postService, PostService } from "../post.service";
import { IAuthUser } from "../../../common/types/express.types";
import { GQLValidation } from "../../../middleware";
import {
  genralPaginationValidation,
  PaginateQuery,
} from "../../../common/validation";
import { GQLReactPost } from "../post.validation";
import { reactOnPostGQLDto } from "../post.dto";
// import { TokenService } from "../../../common/ser

export class PostResolver {
  private postService: PostService;
  constructor() {
    this.postService = postService;
  }

  getAllPosts = async (
    parent: unknown,
    args: PaginateQuery,
    { user }: IAuthUser,
  ) => {
    await GQLValidation<PaginateQuery>(genralPaginationValidation.query, args);
    const data = await this.postService.getAllPosts(args, user);
    return { message: "Done", data };
  };

  reactOnPost = async (
    parent: unknown,
    { postId, react }: reactOnPostGQLDto,
    { user }: IAuthUser,
  ) => {
    await GQLValidation<reactOnPostGQLDto>(GQLReactPost, { postId, react });
    const data = await this.postService.reactPost({ postId }, { react }, user);
    return { message: "Done", data };
  };
}

export const postResolver = new PostResolver();
