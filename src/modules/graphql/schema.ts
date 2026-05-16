import { GraphQLObjectType, GraphQLSchema } from "graphql";
import { userGQLSchema } from "../user";
import { postGQLSchema } from "../post";

const query = new GraphQLObjectType({
  name: "SocialQuery",

  description: "Optional Social text to understand",

  fields: {
    ...userGQLSchema.registerQuery(),
    ...postGQLSchema.registerQuery, // ()
  },
});

const mutation = new GraphQLObjectType({
  name: "SocialMutaion",

  description: "define mutation",

  fields: {
    ...userGQLSchema.registerMutation(),
  },
});

export const schema = new GraphQLSchema({ query, mutation });
