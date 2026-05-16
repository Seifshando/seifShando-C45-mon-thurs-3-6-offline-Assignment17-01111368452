import { HydratedDocument } from "mongoose";
import { IUser } from "../../common/interface";
import { LogoutEnum } from "../../common/enum";
import {
  ACCESS_TOKEN_EXPIRES_IN,
  REFRESH_TOKEN_EXPIRES_IN,
} from "../../config";
import {
  redisService,
  RedisService,
} from "../../common/services/redis.service";
import { TokenService } from "../../common/services";
import { ConflictException } from "../../common/exceptions";

export class UserService {
  private readonly redis: RedisService;
  private readonly tokenService: TokenService;
  constructor() {
    this.redis = redisService;
    this.tokenService = new TokenService();
  }

  public async profileImage(
    file: Express.Multer.File,
    user: HydratedDocument<IUser>,
  ): Promise<any> {
    return user.toJSON();
  }

  public async profile(user: HydratedDocument<IUser>): Promise<any> {
    return user.toJSON();
  }

  public async routate_token(
    user: HydratedDocument<IUser>,
    { sub, iat, jti }: { sub: string; iat: number; jti: string },
    issuer: string,
  ) {
    if ((iat + ACCESS_TOKEN_EXPIRES_IN) * 1000 >= Date.now() + 30000) {
      throw new ConflictException("Current access token still valid");
    }
    await this.tokenService.createRevokeToken({
      sub,
      jti,
      ttl: iat + REFRESH_TOKEN_EXPIRES_IN,
    });
    return this.tokenService.createLoginCredential(user, issuer);
  }

  public async Logout(
    { flag }: { flag: LogoutEnum },
    user: HydratedDocument<IUser>,
    { iat, jti, sub }: { iat: number; jti: string; sub: string },
  ): Promise<number> {
    console.log({ jti, sub });

    let status = 200;
    switch (flag) {
      case LogoutEnum.All:
        user.changeCredentialTime = new Date();
        user.save();

        await this.redis.deleteKey(
          (await this.redis.keys(
            this.redis.baseRevokeTokenKey(sub),
          )) as unknown as string,
        );
        break;

      default:
        await this.tokenService.createRevokeToken({
          sub,
          jti,
          ttl: iat + REFRESH_TOKEN_EXPIRES_IN,
        });

        status = 201;
        break;
    }

    return status;
  }
}

export default new UserService();
