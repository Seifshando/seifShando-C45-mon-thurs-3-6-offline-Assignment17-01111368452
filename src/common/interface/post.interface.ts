import { Types } from "mongoose";
import { IUser } from "./user.interface";
import { AvailiabilityEnum } from "../enum";

export interface IPost {
  // folderId?: string;
  content?: string;
  attachments?: string[];
  availiability: AvailiabilityEnum;
  tags?: IUser[] | Types.ObjectId[];
  likes?: IUser[] | Types.ObjectId[];

  createdBy: IUser | Types.ObjectId; // author
  updatedBy?: IUser | Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  restoredAt: Date;
}

export interface UpdateData {
  availiability?: AvailiabilityEnum;
  content?: string;
  tags?: Types.ObjectId[];
  updatedBy: IUser | Types.ObjectId;
}
