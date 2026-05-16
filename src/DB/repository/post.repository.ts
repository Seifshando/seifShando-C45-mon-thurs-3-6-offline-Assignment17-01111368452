import { IPost } from "../../common/interface";
import { PostModel } from "../model";
import DBRepo from "./base.repository";

class PostRepo extends DBRepo<IPost> {
  constructor() {
    super(PostModel);
  }
}

export default PostRepo;
