import {
  GraphQLEnumType,
  GraphQLID,
  GraphQLInt,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { AvailiabilityEnum } from "../../../common/enum";
import { OneUserType } from "../../user/gql/user.types.gql";

const availiabilityGQLTypeEnum = new GraphQLEnumType({
  name: "availiabilityGQLTypeEnum",
  values: {
    Public: { value: AvailiabilityEnum.Public },
    Freinds: { value: AvailiabilityEnum.Freinds },
    Only_Me: { value: AvailiabilityEnum.Only_Me },
  },
});

export const OnePostType = new GraphQLObjectType({
  name: "onePostType",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLID) },
    folderId: { type: GraphQLString },
    content: { type: GraphQLString },
    attachments: { type: GraphQLString },
    availiability: { type: new GraphQLNonNull(availiabilityGQLTypeEnum) },
    tags: { type: new GraphQLList(OneUserType) },
    likes: { type: new GraphQLList(OneUserType) },

    createdBy: { type: new GraphQLNonNull(OneUserType) }, // author
    updatedBy: { type: OneUserType },

    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    deletedAt: { type: GraphQLString },
    restoredAt: { type: GraphQLString },
  },
});

export const getAllPosts = new GraphQLNonNull(
  new GraphQLObjectType({
    name: "getAllPosts",
    fields: {
      message: { type: new GraphQLNonNull(GraphQLString) },
      data: {
        type: new GraphQLObjectType({
          name: "PostPaginationResponse",
          fields: {
            message: { type: new GraphQLNonNull(GraphQLString) },
            docs: { type: new GraphQLList(OnePostType) },
            currentPage: { type: GraphQLInt },
            size: { type: GraphQLInt },
            totalPages: { type: GraphQLInt },
          },
        }),
      },
    },
  }),
);

export const reactOnPost = new GraphQLObjectType({
  name: "reactOnPostResponse",
  fields: {
    message: { type: new GraphQLNonNull(GraphQLString) },
    data: { type: OnePostType },
  },
});
