import type{ NextFunction, Request, Response } from "express";
import { TypeTokenEnum } from "../common/enum";
import { BadRequestException, UnauthorizedException } from "../common/exceptions";
import { TokenService } from "../common/services";

export const authintecation = (tokenType = TypeTokenEnum.Access) => {
    const tokenService = new TokenService() 
    return async (req:Request, res:Response, next:NextFunction) => {
    const [schema, credential] = req.headers.authorization?.split(" ") || [];
    if (!schema || !credential) {
      throw new UnauthorizedException(
     "missing authentication credentials",
      );
    }

    switch (schema) {
      case "Basic":
        break;
      case "Bearer":
        const {decoded, user} = await tokenService.decodeToken({
          token: credential,
          tokenType,
        });
        req.user= user
        req.decoded= decoded
        break;
      default:
        throw new BadRequestException("Invalid authentication schema");
    }
    next();
  };
};
