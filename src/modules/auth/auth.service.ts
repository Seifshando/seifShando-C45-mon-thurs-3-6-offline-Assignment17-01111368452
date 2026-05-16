import { IUser } from "../../common/interface";
import {
  ConfirmEmailDto,
  LoginDto,
  ResendConfirmEmailDto,
  SignupDto,
} from "./auth.dto";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../common/exceptions";
import { UserRepo } from "../../DB/repository";
import { compareHash, createOtp, generateHash } from "../../common/utils";
import { otpTemplate, sendEmail } from "../../common/utils/email";
import {
  KeyType,
  redisService,
  RedisService,
} from "../../common/services/redis.service";
import { eventEmitter } from "../../common/utils/email/event.email";
import { EmailEnum, ProviderEnum, RoleEnum } from "../../common/enum";
import {
  notificationService,
  NotificationService,
  TokenService,
} from "../../common/services";
import { ILoginResponse } from "./auth.entity";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { GOOGLE_CLIENT_ID } from "../../config";
// import { DBRepo } from "../../DB/repository";

class AuthenticationService {
  private readonly tokenService: TokenService;
  private readonly userRepo: UserRepo;
  private readonly redis: RedisService;
  private readonly notification: NotificationService;

  constructor() {
    this.userRepo = new UserRepo();
    this.tokenService = new TokenService();
    this.notification = notificationService;
    this.redis = redisService;
  }

  private async sendEmailOtp({ email, subject, title }: KeyType) {
    const isBlockTtl: number | null = await this.redis.ttl(
      this.redis.blockOtpKey({ email, subject }),
    );

    if ((isBlockTtl as number) > 0) {
      throw new BadRequestException(
        `You can't get otp while you have been blocked, try after ${isBlockTtl}`,
      );
    }
    const remainingOtpTtl: number | null = await this.redis.ttl(
      this.redis.otpKey({ email, subject }),
    );

    if ((remainingOtpTtl as number) > 0) {
      throw new BadRequestException(
        `current OTP still valid, and will expired in ${remainingOtpTtl}`,
      );
    }

    let maxTrial: string | null = await this.redis.get(
      this.redis.maxAttemptOtpKey({ email, subject }),
    );

    if (Number(maxTrial) >= 3) {
      await this.redis.set({
        key: this.redis.blockOtpKey({ email, subject }),
        value: 1,
        ttl: 60,
      });
      throw new BadRequestException(
        `you reached the max trial, max trial is ${maxTrial}`,
      );
    }
    const otpCode = await createOtp();

    await this.redis.set({
      key: this.redis.otpKey({ email, subject }),
      value: await generateHash({ plainText: `${otpCode}` }),
      ttl: 120,
    });

    eventEmitter.emit("sendEmail", async () => {
      await sendEmail({
        to: email,
        subject,
        html: otpTemplate(otpCode, email, title as string),
      });
    });

    await this.redis.incr(this.redis.maxAttemptOtpKey({ email, subject }));
  }

  public async login(
    inputs: LoginDto,
    issuer: string,
  ): Promise<ILoginResponse> {
    const { email, password, FCM } = inputs;

    const user = await this.userRepo.findOne({
      filter: {
        email,
        // confirmEmail: { $exists: true },
        provider: ProviderEnum.System,
      },
    });
    if (
      !user ||
      !(await compareHash({
        plainText: password,
        cipherText: user.password,
      }))
    ) {
      throw new NotFoundException("Invalid login credentials");
    }
    if (FCM) {
      await this.redis.addFcm({ userId: user._id, FcmToken: FCM });
      const tokens = await this.redis.getFcms(user._id);
      if (tokens.length) {
        await this.notification.sendNotifications({
          tokens,
          data: { title: "Login", body: `New login at ${new Date()}` },
        });
      }
    }

    return await this.tokenService.createLoginCredential(user, issuer);
  }

  public async signup({
    username,
    email,
    password,
    phone,
  }: SignupDto): Promise<IUser> {
    const checkIfUserExist = await this.userRepo.findOne({
      filter: { email },
      projection: "email",
      options: { lean: false } /* * */,
    });
    if (checkIfUserExist) {
      throw new ConflictException("Email already exist");
    }

    const user = await this.userRepo.create({
      data: {
        username,
        email,
        password,
        phone: phone as string,
      },
    });
    if (!user) {
      throw new BadRequestException("Fail");
    }

    this.sendEmailOtp({
      email,
      subject: EmailEnum.CONFIRM_EMAIL,
      title: "Verify Email",
    });

    return user.toJSON();
  }

  public async confirmEmail({ email, otp }: ConfirmEmailDto): Promise<void> {
    const account = await this.userRepo.findOne({
      filter: {
        email,
        confirmEmail: { $exists: false },
        provider: ProviderEnum.System,
      },
    });

    if (!account) {
      throw new NotFoundException("Account notfound !");
    }
    const hashOtp = await this.redis.get(
      this.redis.otpKey({ email, subject: EmailEnum.CONFIRM_EMAIL }),
    );
    if (!hashOtp) {
      throw new NotFoundException("Expired otp");
    }
    if (
      !(await compareHash({ plainText: otp as string, cipherText: hashOtp }))
    ) {
      throw new ConflictException("Invalid otp or email");
    }
    account.confirmEmail = new Date();
    await account.save();

    const OTPKey = this.redis.otpKey({
      email,
      subject: EmailEnum.CONFIRM_EMAIL,
    });
    const delMaxAttemptsKeys = this.redis.maxAttemptOtpKey({
      email,
      subject: EmailEnum.CONFIRM_EMAIL,
    });

    await this.redis.deleteKey(OTPKey, delMaxAttemptsKeys);

    return;
  }

  public async resendEmail({ email }: ResendConfirmEmailDto): Promise<void> {
    const account = await this.userRepo.findOne({
      filter: {
        email,
        confirmEmail: { $exists: false }, // after finsh make it false
        provider: ProviderEnum.System,
      },
    });

    if (!account) {
      throw new NotFoundException("Failed to find matched accounts !");
    }

    await this.sendEmailOtp({
      email,
      subject: EmailEnum.CONFIRM_EMAIL,
      title: "Verify Email",
    });

    return;
  }

  // OAuth Client
  private async verifyGoogleAccount(idToken: string): Promise<TokenPayload> {
    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
      idToken,
      audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload?.email_verified) {
      throw new BadRequestException("Invalid token payload");
    }

    return payload;
  }

  async signupWithGmail(idToken: string, issuer: string) {
    const payload = await this.verifyGoogleAccount(idToken);

    if (!payload.email_verified) {
      throw new NotFoundException("Email not verified");
    }
    const checkIfUser = await this.userRepo.findOne({
      filter: { email: payload.email as string },
    });
    if (checkIfUser) {
      if (checkIfUser?.provider != ProviderEnum.Google) {
        throw new ConflictException("Invalid account provider");
      }
      return {
        status: 200,
        credentials: await this.loginWithGmail(idToken, issuer),
      };
    }
    const user = await this.userRepo.createOne({
      data: {
        firstName: payload.given_name as string,
        lastName: payload.family_name as string,
        email: payload.email as string,
        password: await generateHash({
          plainText: payload.sub as unknown as string,
        }),
        provider: ProviderEnum.Google,
        username: payload?.email?.split("@")[0] as string,
        role: RoleEnum.User,
      },
    });
    // console.log({ user });

    return {
      status: 201,
      credentials: await this.tokenService.createLoginCredential(user, issuer),
    };
  }

  async loginWithGmail(idToken: string, issuer: string) {
    const payload = await this.verifyGoogleAccount(idToken);

    if (!payload) {
      throw new NotFoundException("Invalid credentials");
    }
    const user = await this.userRepo.findOne({
      filter: {
        email: payload.email as string,
      },
    });
    if (!user) {
      throw new ConflictException("Invalid credentials");
    }

    return await this.tokenService.createLoginCredential(user, issuer);
  }
}

export default new AuthenticationService();
