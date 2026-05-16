import { GraphQLNonNull, GraphQLString } from "graphql";

export const UserGQLArgs = {
  search: { type: new GraphQLNonNull(GraphQLString) },
};
