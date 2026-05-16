import { createClient, RedisArgument, RedisClientType } from "redis";
import { REDIS_URI } from "../../config";
import { EmailEnum } from "../enum";
import { Types } from "mongoose";
import { RedisVariadicArgument } from "@redis/client/dist/lib/commands/generic-transformers";

export type KeyType = { email: string; subject: EmailEnum; title?: string };

export class RedisService {
  private readonly client: RedisClientType;
  constructor() {
    this.client = createClient({ url: REDIS_URI });
    this.handleEvents();
  }

  public handleEvents = async () => {
    this.client.on("error", (error) => {
      console.log(`Fail to connect Redis 💥 ---> ${error}`);
    });
    this.client.on("ready", () => {
      console.log(`Redis is ready ❤`);
    });
  };

  public connectRedis = async () => {
    this.client.connect();
    console.log(`Redis is connected ✔`);
  };

  baseRevokeTokenKey = (userId: Types.ObjectId | string): string => {
    return `revokedToken::${userId}`;
  };

  revokeTokenKey = ({
    userId,
    jti,
  }: {
    userId: Types.ObjectId | string;
    jti: string;
  }): string => {
    return `${this.baseRevokeTokenKey(userId)}::${jti}`;
  };

  otpKey = ({ email, subject = EmailEnum.CONFIRM_EMAIL }: KeyType): string => {
    return `OTP::${email}::${subject}`;
  };

  maxAttemptOtpKey = ({
    email,
    subject = EmailEnum.CONFIRM_EMAIL,
  }: KeyType): string => {
    return `${this.otpKey({ email, subject })}::maxAttempts`;
  };

  blockOtpKey = ({
    email,
    subject = EmailEnum.CONFIRM_EMAIL,
  }: KeyType): string => {
    return `${this.otpKey({ email, subject })}::block`;
  };

  set = async ({
    key,
    value,
    ttl,
  }: {
    key: string;
    value: string | object | number;
    ttl?: number;
  }): Promise<string | null> => {
    try {
      let data = typeof value === "string" ? value : JSON.stringify(value);
      return ttl
        ? await this.client.set(key, data, { EX: ttl })
        : await this.client.set(key, data);
    } catch (error) {
      console.log(`Fail with redis set operation`, error);
      return null;
    }
  };

  get = async (key: RedisArgument): Promise<string | null> => {
    try {
      try {
        return JSON.parse((await this.client.get(key)) as string);
      } catch (error) {
        return await this.client.get(key);
      }
    } catch (error) {
      console.log(`Fail with redis get operation`, error);
      return null;
    }
  };

  mGet = async (keys: string[]): Promise<(string | null)[] | null> => {
    try {
      return await this.client.mGet(keys);
    } catch (error) {
      console.log(`Fail with redis get operation`, error);
      return null;
    }
  };

  keys = async (prefix: RedisArgument): Promise<(string[] | number) | null> => {
    try {
      if (!this.client.exists(prefix)) return 0;
      return await this.client.keys(`${prefix}*`);
    } catch (error) {
      console.log(`Fail with redis Keys operation`, error);
      return null;
    }
  };

  update = async ({
    key,
    value,
    ttl,
  }: {
    key: string;
    value: string | object;
    ttl: number;
  }): Promise<string | number | null> => {
    try {
      if (!this.client.exists(key)) return 0;
      return await this.set({ key, value, ttl });
    } catch (error) {
      console.log(`Fail with redis update operation`, error);
      return null;
    }
  };

  incr = async (key: RedisArgument): Promise<number | null> => {
    try {
      return await this.client.incr(key);
    } catch (error) {
      console.log(`Fail with redis incr operation`, error);
      return null;
    }
  };

  deleteKey = async (
    maxAttemptOtpKey?: string,
    ...keys: Array<RedisVariadicArgument>
  ): Promise<number | null> => {
    try {
      if (!keys.length || keys[0] === undefined) return 0;
      return await this.client.del(keys as RedisVariadicArgument);
    } catch (error) {
      console.log(`Fail with redis delete operation`, error);
      return null;
    }
  };

  ttl = async (key: RedisArgument): Promise<number | null> => {
    try {
      if (!this.client.exists(key)) return 0;
      return await this.client.ttl(key);
    } catch (error) {
      console.log(`Fail with redis ttl operation`, error);
      return null;
    }
  };

  exists = async (key: RedisArgument): Promise<number | null> => {
    try {
      return await this.client.exists(key);
    } catch (error) {
      console.log(`Fail with redis exists operation`, error);
      return null;
    }
  };

  expire = async ({
    key,
    ttl,
  }: {
    key: RedisArgument;
    ttl: number;
  }): Promise<number | null> => {
    try {
      if (!this.client.exists(key)) return 0;
      return await this.client.expire(key, ttl);
    } catch (error) {
      console.log(`Fail with redis expire operation`, error);
      return null;
    }
  };

  FcmKey = (userId: Types.ObjectId | string) => {
    return `user:FCM:${userId.toString()}`;
  };

  addFcm = async ({
    userId,
    FcmToken,
  }: {
    userId: Types.ObjectId | string;
    FcmToken: string;
  }) => {
    return await this.client.sAdd(this.FcmKey(userId), FcmToken);
  };

  remFcm = async ({
    userId,
    FcmToken,
  }: {
    userId: Types.ObjectId | string;
    FcmToken: string;
  }) => {
    return await this.client.sRem(this.FcmKey(userId), FcmToken);
  };

  remFcmUser = async (userId: Types.ObjectId | string) => {
    return await this.client.del(this.FcmKey(userId));
  };

  getFcms = async (userId: Types.ObjectId | string) => {
    return await this.client.sMembers(this.FcmKey(userId));
  };

  hasFcms = async (userId: Types.ObjectId | string) => {
    return await this.client.sCard(this.FcmKey(userId));
  };
}

export const redisService = new RedisService();
