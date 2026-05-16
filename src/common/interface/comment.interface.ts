import { Types } from "mongoose";
import { IUser } from "./user.interface";

export interface IComment {
  postId: Types.ObjectId | string;
  content?: string;
  attachments?: string[];
  tags?: IUser[] | Types.ObjectId[];
  likes?: IUser[] | Types.ObjectId[];

  commentId: Types.ObjectId | string; // for reply comment

  createdBy: IUser | Types.ObjectId; // author
  updatedBy?: IUser | Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  restoredAt: Date;
}

export interface CommentData {
  content?: string;
  tags?: Types.ObjectId[];
  updatedBy?: IUser | Types.ObjectId;
  createdBy: IUser | Types.ObjectId;
  postId: Types.ObjectId | string;
  commentId?: Types.ObjectId | string;
}