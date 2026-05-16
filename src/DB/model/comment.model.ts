import { HydratedDocument, models, Schema, Types } from "mongoose";
import { model } from "mongoose";
import { IComment } from "../../common/interface/comment.interface";

const CommentSchema = new Schema<IComment>(
  {
    content: {
      type: String,
      required: function (this) {
        return !this.attachments?.length;
      },
    },
    attachments: { type: [String] },

    postId: { type: Types.ObjectId, ref: "Post", required: true },

    commentId: { type: Types.ObjectId, ref: "Post" },

    tags: { type: Types.ObjectId, ref: "User" },
    likes: { type: Types.ObjectId, ref: "User" },
    createdBy: { type: Types.ObjectId, ref: "User" },
    updatedBy: { type: Types.ObjectId, ref: "User" },

    deletedAt: Date,
    restoredAt: Date,
  },
  {
    timestamps: true,
    collection: "Comment",
    strict: false,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

CommentSchema.virtual("Replies", {
  localField: "_id",
  foreignField: "commentId",
  ref: "Comment",
  // justOne: true,
  // applyToArray: true
})


CommentSchema.pre(["find", "findOne", "countDocuments"], function () {
  const query = this.getFilter();
  if (query.paranoid_id === false) {
    this.setQuery({ ...query });
  } else {
    this.setQuery({ deletedAt: { $exists: false }, ...query });
  }
});

CommentSchema.pre(["updateOne", "findOneAndUpdate"], function () {
  const update = this.getUpdate() as HydratedDocument<IComment>;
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

CommentSchema.pre(["deleteOne", "findOneAndDelete", "deleteMany"], function () {
  const query = this.getFilter();
  const options = this.getOptions() as { force?: boolean };
  if (options.force || query.force) {
    this.setQuery({ ...query });
  } else {
    this.setQuery({ deletedAt: { $exists: true }, ...query });
  }
});

export const CommentModel = models.Comment || model<IComment>("Comment", CommentSchema);
CommentModel.syncIndexes();
