import { GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLNonNull, GraphQLString } from "graphql";

export const getAllPosts = {
  page: { type: GraphQLInt },
  size: { type: GraphQLInt },
  search: { type: GraphQLString },
};

export const reactOnPost = {
  userId: { type: new GraphQLNonNull(GraphQLID) },
  react: {type: new GraphQLEnumType({
    name:"Reactenum",
    values: {
      DisLike: {value: 0},
      Like: {value: 1}
    }
  })}
};
