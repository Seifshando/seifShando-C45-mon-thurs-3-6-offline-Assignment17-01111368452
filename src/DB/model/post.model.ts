import { HydratedDocument, models, Schema, Types } from "mongoose";
import { IPost } from "../../common/interface";
import { model } from "mongoose";
import { AvailiabilityEnum } from "../../common/enum";

const PostSchema = new Schema<IPost>(
  {
    // folderId: {type:String, required: false},
    content: {
      type: String,
      required: function (this) {
        return !this.attachments?.length;
      },
    },
    attachments: { type: [String] },
    availiability: {
      type: Number,
      enum: AvailiabilityEnum,
      default: AvailiabilityEnum.Public,
    },
    tags: { type: Types.ObjectId, ref: "User" },
    likes: { type: Types.ObjectId, ref: "User" },
    createdBy: { type: Types.ObjectId, ref: "User" },
    updatedBy: { type: Types.ObjectId, ref: "User" },

    deletedAt: Date,
    restoredAt: Date,
  },
  {
    timestamps: true,
    collection: "Posts",
    strict: false,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// post._id ---> comment.postId
PostSchema.virtual("Comments", {
  localField: "_id",
  foreignField: "postId",
  ref: "Comment",
  justOne: true,
  // applyToArray: true
})

PostSchema.pre(["find", "findOne", "countDocuments"], function () {
  const query = this.getFilter();
  if (query.paranoid_id === false) {
    this.setQuery({ ...query });
  } else {
    this.setQuery({ deletedAt: { $exists: false }, ...query });
  }
});

PostSchema.pre(["updateOne", "findOneAndUpdate"], function () {
  const update = this.getUpdate() as HydratedDocument<IPost>;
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

PostSchema.pre(["deleteOne", "findOneAndDelete", "deleteMany"], function () {
  const query = this.getFilter();
  const options = this.getOptions() as { force?: boolean };
  if (options.force || query.force) {
    this.setQuery({ ...query });
  } else {
    this.setQuery({ deletedAt: { $exists: true }, ...query });
  }
});

export const PostModel = models.Post || model<IPost>("Post", PostSchema);
PostModel.syncIndexes();
