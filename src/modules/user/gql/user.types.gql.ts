import {
  GraphQLEnumType,
  GraphQLID,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../../common/enum";

const GenderGQLEnumType = new GraphQLEnumType({
  name: "GenderGQLEnumType",
  values: {
    Male: { value: GenderEnum.Male },
    Female: { value: GenderEnum.Female },
  },
});

const ProviderGQLEnumType = new GraphQLEnumType({
  name: "ProviderGQLEnumType",
  values: {
    System: { value: ProviderEnum.System },
    Google: { value: ProviderEnum.Google },
  },
});

const RoleGQLEnumType = new GraphQLEnumType({
  name: "RoleGQLEnumType",
  values: {
    User: { value: RoleEnum.User },
    Admin: { value: RoleEnum.Admin },
  },
});

export const OneUserType: GraphQLObjectType = new GraphQLObjectType({
  name: "UserProfileType",
  fields: () => ({
    _id: { type: new GraphQLNonNull(GraphQLID) },
    username: { type: new GraphQLNonNull(GraphQLString) },
    firstName: { type: new GraphQLNonNull(GraphQLString) },
    lastName: { type: new GraphQLNonNull(GraphQLString) },
    email: { type: new GraphQLNonNull(GraphQLString) },
    phone: { type: GraphQLString },
    password: { type: new GraphQLNonNull(GraphQLString) },
    slug: { type: new GraphQLNonNull(GraphQLString) },

    prpfilePicture: { type: GraphQLString },
    prpfileCoverPicture: { type: new GraphQLList(GraphQLString) },
    gender: { type: GenderGQLEnumType },
    provider: { type: ProviderGQLEnumType },
    role: { type: RoleGQLEnumType },
    changeCredentialTime: { type: GraphQLString },
    DOB: { type: GraphQLString },
    confirmEmail: { type: GraphQLString },
    createdAt: { type: GraphQLString },
    updateddAt: { type: GraphQLString },
    deletedAt: { type: GraphQLString },
    restoredAt: { type: GraphQLString },
    friends: { type: OneUserType },
  }),
});

export const profile = new GraphQLNonNull(
  new GraphQLObjectType({
    name: "profileResponse",
    description: "Types for profile",
    fields: {
      message: { type: new GraphQLNonNull(GraphQLString) },
      data: {
        type: OneUserType,
      },
    },
  }),
);
