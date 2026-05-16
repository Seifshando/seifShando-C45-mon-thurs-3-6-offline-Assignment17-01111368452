import * as PostTypeGQLSchema from "./post.type.gql";
import * as PostArgsGQLSchema from "./post.args.gql";
import { PostResolver, postResolver } from "./post.resolver";

export class PostGQLSchema {
  private postResolver: PostResolver;
  constructor() {
    this.postResolver = postResolver;
  }

  registerQuery() {
    return {
      getAllPosts: {
        type: PostTypeGQLSchema.getAllPosts,
        args: PostArgsGQLSchema.getAllPosts,
        resolve: this.postResolver.getAllPosts,
      },
    };
  }

  registerMutation() {
    return {
      reactOnPost: {
        type: PostTypeGQLSchema.reactOnPost,
        args: PostArgsGQLSchema.reactOnPost,
        resolve: this.postResolver.getAllPosts,
      },
    };
  }
}

export const postGQLSchema = new PostGQLSchema();
