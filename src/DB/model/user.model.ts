import { HydratedDocument, model, models, Schema, Types } from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/enum";
import { IUser } from "../../common/interface";
import { BadRequestException } from "../../common/exceptions";
import { encryption, generateHash } from "../../common/utils";

const userSchema = new Schema<IUser>(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: {
      type: String,
      required: function (this) {
        return this.provider == ProviderEnum.System;
      },
    },
    slug: {
      type: String,
      required: true,
    },
    // confirmPassword: {type: String, required: function(this){
    //     return this.provider == ProviderEnum.System
    // }},
    phone: { type: String },
    prpfilePicture: { type: String },
    prpfileCoverPicture: { type: [String] },
    gender: { type: Number, enum: GenderEnum, default: GenderEnum.Male },
    role: { type: Number, enum: RoleEnum, default: RoleEnum.User },
    provider: {
      type: Number,
      enum: ProviderEnum,
      default: ProviderEnum.System,
    },
    friends: [{ type: Types.ObjectId, ref: "User" }],
    changeCredentialTime: { type: Date },
    DOB: { type: Date },
    confirmEmail: { type: Date },
    deletedAt: { type: Date },
    restoredAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    collection: "Social_Users",
    strict: true,
    strictQuery: true,
  },
);

userSchema
  .virtual("username")
  .set(function (value: string) {
    const [firstName, lastName] = (value.split(" ") || []) as string[];
    this.firstName = firstName as string;
    this.lastName = lastName as string;
    this.slug = value.replaceAll(/\s+/g, "-");
  })
  .get(function () {
    return `${this.firstName}` + " " + `${this.lastName}`;
  });

userSchema.pre(["find", "findOne"], function () {
  const query = this.getFilter();
  if (query.paranoid_id === false) {
    this.setQuery({ ...query });
  } else {
    this.setQuery({ deletedAt: { $exists: false }, ...query });
  }
});

userSchema.pre(["updateOne", "findOneAndUpdate"], function () {
  const update = this.getUpdate() as HydratedDocument<IUser>;
  if (update.deletedAt) {
    this.setUpdate({ ...update, $unset: { restoredAt: 1 } });
  }

  if (update.restoredAt) {
    this.setUpdate({ ...update, $unset: { deletedAt: 1 } });
    this.setQuery({ deletedAt: { $exists: true }, ...this.getFilter() });
  }

  const query = this.getFilter();
  if (query.paranoid_id === false) {
    this.setQuery({ ...query });
  } else {
    this.setQuery({ deletedAt: { $exists: false }, ...query });
  }
});

userSchema.pre(["deleteOne", "findOneAndDelete", "deleteMany"], function () {
  const query = this.getFilter();
  const options = this.getOptions() as { force?: boolean };
  if (options.force || query.force) {
    this.setQuery({ ...query });
  } else {
    this.setQuery({ deletedAt: { $exists: true }, ...query });
  }
});

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await generateHash({ plainText: this.password });
  }
  if (this.phone && this.isModified("phone")) {
    this.phone = await encryption(this.phone);
  }
});

userSchema.pre("validate", function () {
  if (this.password && this.provider === ProviderEnum.Google) {
    throw new BadRequestException("Google account cannot hold password");
  }
});

userSchema.post("validate", function () {
  if (!this.slug || this.slug.includes(" ")) {
    throw new BadRequestException("Invalid slug format");
  }
});

export const UserModel = models.User || model<IUser>("User", userSchema);

// for study

// userSchema.pre("updateOne", {document: true}, function(){
//   console.log(this);
// })

// userSchema.pre("insertMany", function(docs){
//   // console.log({this:this, docs:docs});

// })

// userSchema.post("insertMany", function(docs, next){
//   console.log({this:this, docs:docs});

//   next()
// })
