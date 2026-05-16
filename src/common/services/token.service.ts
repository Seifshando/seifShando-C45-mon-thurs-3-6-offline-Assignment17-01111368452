import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN, SYSTEM_ACCESS_TOKEN_SECRET_KEY, SYSTEM_REFRESH_TOKEN_SECRET_KEY, USER_ACCESS_TOKEN_SECRET_KEY, USER_REFRESH_TOKEN_SECRET_KEY } from "../../config";
import { RoleEnum, TypeTokenEnum } from "../enum";
import { BadRequestException, ConflictException, NotFoundException, UnauthorizedException } from "../exceptions";
import { UserRepo } from "../../DB/repository";
import { redisService, RedisService } from "./redis.service";
import { randomUUID } from "node:crypto";
import { IUser } from "../interface";
import { HydratedDocument, Types } from "mongoose";
import { ILoginResponse } from "../../modules/auth/auth.entity";

type SignatureType = {
    accessSignatuer:string,
    refreshSignature:string
}

export class TokenService {
    private readonly redis: RedisService;
    private readonly userRepo: UserRepo;
  constructor() {
    this.userRepo = new UserRepo();
    this.redis = redisService;

  }

  sign = async ({
    payload,
    secret = USER_ACCESS_TOKEN_SECRET_KEY,
    options,
  }: {
    payload: object;
    secret?: string;
    options?: SignOptions;
  }): Promise<string> => {
    return jwt.sign(payload, secret, options);
  };

  verify = async ({
    token,
    secret = USER_ACCESS_TOKEN_SECRET_KEY,
    options,
  }: {
    token: string;
    secret?: string;
    options?: SignOptions;
  }): Promise<JwtPayload> => {
    return jwt.verify(token, secret) as JwtPayload;
  };

  detectSignatureLevel = async (role:RoleEnum):Promise<SignatureType> => {
    let signature:SignatureType;
    switch (role) {
      case RoleEnum.Admin:
        signature = {
          accessSignatuer: SYSTEM_ACCESS_TOKEN_SECRET_KEY,
          refreshSignature: SYSTEM_REFRESH_TOKEN_SECRET_KEY,
        };
        break;

      default:
        signature = {
          accessSignatuer: USER_ACCESS_TOKEN_SECRET_KEY,
          refreshSignature: USER_REFRESH_TOKEN_SECRET_KEY,
        };
        break;
    }
    return signature;
  };

  getTokenSignature = async ({
    tokenType = TypeTokenEnum.Access,
    role,
  }: {
    tokenType: TypeTokenEnum;
    role: RoleEnum;
  }):Promise<string> => {
    const signatures = await this.detectSignatureLevel(role);
    let signature;
    switch (tokenType) {
      case TypeTokenEnum.Refresh:
        signature = signatures.refreshSignature;
        break;

      default:
        signature = signatures.accessSignatuer;
        break;
    }
    return signature;
  };

  decodeToken = async ({
    token = "",
    tokenType = TypeTokenEnum.Access,
  }: {
    token: string;
    tokenType: TypeTokenEnum;
  }):Promise<{
    user: HydratedDocument<IUser>,
    decoded: JwtPayload
  }>=> {
    const decoded = jwt.decode(token) as JwtPayload;

    if (!decoded?.aud?.length) {
      throw new BadRequestException(  "Invalid token format" );
    }

    const [tokenApproch, level] = decoded.aud || []; // 0 or 1

    if(tokenApproch==undefined || level==undefined){
        throw new BadRequestException("Missing token audience")
    }
    if (tokenType != tokenApproch as unknown as TypeTokenEnum) {
      throw new ConflictException(`Unexpected token type ${tokenApproch} we expected ${tokenType}`,);
    }

    if (
      decoded.jti &&
      (await this.redis.get(this.redis.revokeTokenKey({ userId: (decoded.sub as unknown as string), jti: decoded.jti })))
    ) {
      throw new UnauthorizedException("invalid login session");
    }

    const secret = await this.getTokenSignature({ tokenType: tokenApproch as unknown as TypeTokenEnum, role: level  as unknown as RoleEnum });

    const verfied = await this.verify({token, secret});

    if(!verfied?.sub) {
      throw new BadRequestException("Invalid token payload")
    } 

    const user = await this.userRepo.findById({_id: verfied.sub as unknown as Types.ObjectId});

    if (!user) {
      throw new NotFoundException( "User not found");
    }

    // console.log({
    //   logout: user.changeCredentialTime?.getTime(),
    //   iat: (decoded.iat as number | 0) * 1000  
    // });
    if (
      user.changeCredentialTime &&
      user.changeCredentialTime?.getTime() >= (decoded.iat as number | 0) * 1000
    ) {
      throw new UnauthorizedException("invalid login session" );
    }

    return { user, decoded };
  };

  createLoginCredential = async (user:HydratedDocument<IUser>, issuer:string):Promise<ILoginResponse> => {
    const jwtid = randomUUID();
    const { accessSignatuer, refreshSignature } = await this.detectSignatureLevel(user?.role as unknown as RoleEnum);
    const payload = {
      sub: user._id,
    };

    const accessToken = await this.sign({
      payload,
      secret: accessSignatuer,
      options: {
        issuer,
        audience: [TypeTokenEnum.Access as unknown as string, user.role as unknown as string],
        expiresIn: ACCESS_TOKEN_EXPIRES_IN,
        jwtid,
      },
    });
    const refreshToken = await this.sign({
      payload,
      secret: refreshSignature,
      options: {
        issuer,
        audience: [TypeTokenEnum.Refresh as unknown as string, user.role as unknown as string],
        expiresIn: REFRESH_TOKEN_EXPIRES_IN,
        jwtid,
      },
    });
    return { accessToken, refreshToken };
  };

  createRevokeToken = async ({ sub, jti, ttl }:{ sub:Types.ObjectId | string, jti:string, ttl:number }) => {
  await this.redis.set({
    key: this.redis.revokeTokenKey({ userId: sub, jti }),
    value: jti,
    ttl,
  });
  return;
};
}
