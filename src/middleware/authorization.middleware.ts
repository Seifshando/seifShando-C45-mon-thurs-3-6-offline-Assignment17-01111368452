import type { NextFunction, Request, Response } from "express";
import { ForbiddenException, GQLErrorException } from "../common/exceptions";
import { RoleEnum } from "../common/enum";
import { HydratedDocument } from "mongoose";
import { IUser } from "../common/interface";

export const authorization = (roleAccess: RoleEnum[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roleAccess.includes(req.user.role as RoleEnum)) {
      // استخدمنا ?. للأمان
      throw new ForbiddenException("You are not authorized");
    }
    return next();
  };
};

export const GqlAuthorization = async(roleAccess: RoleEnum[], user:HydratedDocument<IUser>):Promise<Boolean> => {
    if (!roleAccess.includes(user.role as RoleEnum)) {
      throw GQLErrorException(new ForbiddenException("You are not authorized"))
    }
    return true
};
