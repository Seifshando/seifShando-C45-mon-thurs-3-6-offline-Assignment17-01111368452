import { IUser } from "../../common/interface";
import { UserModel } from "../model";
import DBRepo from "./base.repository";

class UserRepo extends DBRepo<IUser> {
  constructor() {
    super(UserModel);
  }
}

export default UserRepo;
