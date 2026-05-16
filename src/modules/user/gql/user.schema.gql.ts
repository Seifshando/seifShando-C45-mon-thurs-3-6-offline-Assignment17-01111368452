import { GraphQLNonNull, GraphQLString } from "graphql";
import * as UserGQLTypes from "./user.types.gql";
import * as UserGQLArgs from "./user.args.gql";
import { userGQLResolver, UserGQLResolver } from "./user.resolver";
export class UserGQLSchema {
  private userGQLResolver: UserGQLResolver;
  
  constructor() {
    this.userGQLResolver = userGQLResolver;
  }

  // 💡 حولها لـ Arrow Function عشان تحافظ على الـ this
  registerQuery = () => {
    return {
      welcome: {
        type: UserGQLTypes.profile,
        args: UserGQLArgs.UserGQLArgs,
        resolve: this.userGQLResolver.Profile, // تأكد إن الـ resolver نفسه معمول له bind
      },
    };
  }

  registerMutation = () => {
    return {
      Like: {
        type: new GraphQLNonNull(GraphQLString),
        args: {
          name: { type: new GraphQLNonNull(GraphQLString) },
          search: { type: new GraphQLNonNull(GraphQLString) },
        },
        resolve: (parent: unknown, args: any): string => {
          return `Hello`;
        },
      },
    };
  }
}

export const userGQLSchema = new UserGQLSchema();
