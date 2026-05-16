import {config} from "dotenv"
import {resolve} from "node:path"

// export const NODE_ENV = process.env.NODE_ENV as string;

// type EnvType = {
//     development: string,
//     production: string,
// }

// const envPaths:EnvType = {
//   development: "./config/.env.development",
//   production: "./config/.env.production",
// };



config({path: resolve(`./.env.${process.env.NODE_ENV}`)})

export const port = process.env.PORT


export const DB_URI = process.env.DB_URI as string;
export const ENV_BINARY = process.env.ENV_BINARY as string;
export const USER_ACCESS_TOKEN_SECRET_KEY =
  process.env.USER_ACCESS_TOKEN_SECRET_KEY as string;
export const USER_REFRESH_TOKEN_SECRET_KEY =
  process.env.USER_REFRESH_TOKEN_SECRET_KEY as string;
export const SYSTEM_ACCESS_TOKEN_SECRET_KEY =
  process.env.SYSTEM_ACCESS_TOKEN_SECRET_KEY as string;
export const SYSTEM_REFRESH_TOKEN_SECRET_KEY =
  process.env.SYSTEM_REFRESH_TOKEN_SECRET_KEY as string;
export const ACCESS_TOKEN_EXPIRES_IN = parseInt(process.env.ACCESS_TOKEN_EXPIRES_IN ?? "1800");
export const REFRESH_TOKEN_EXPIRES_IN = parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN ?? "1800");
// EXPORT GOOGLE_CLIENT_ID
export const SALT_ROUND = Number(process.env.SALT_ROUND);
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID as string;
export const REDIS_URI = process.env.REDIS_URI as string;
export const EMAIL_APP = process.env.EMAIL_APP as string;
export const EMAIL_APP_PASSWORD = process.env.EMAIL_APP_PASSWORD as string;
export const Application_Name = process.env.Application_Name as string;
export const CLOUD_NAME = process.env.CLOUD_NAME as string;
export const CLOUD_API_KEY = process.env.CLOUD_API_KEY as string;
export const CLOUD_API_SECRET_KEY = process.env.CLOUD_API_SECRET_KEY as string;