import { IComment } from "../../common/interface/comment.interface";
import { CommentModel } from "../model";
import DBRepo from "./base.repository";

class CommentRepo extends DBRepo<IComment> {
  constructor() {
    super(CommentModel);
  }
}

export default CommentRepo;
