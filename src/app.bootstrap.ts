import express from "express";

import { authRouter, postRouter, schema, userRouter } from "./modules";

import { authintecation, globalErrorHandling } from "./middleware";

import { port } from "./config";

import connectDB from "./DB/connection.db";

import { redisService } from "./common/services/redis.service";

import cors from "cors";

import { createHandler } from "graphql-http";

const bootstrap = async (): Promise<void> => {
  const app = express();

  app.use(cors());

  app.use(express.json());

  // DB connection

  await connectDB();

  //Redis connection

  await redisService.connectRedis();

  app.all(
    "/graphql",
    authintecation(),
    createHandler({
      schema: schema,
      context: (req)=>({req})
      // context: (req: any) => {
      //   return {
      //     user: req.raw,
      //     decoded: req.raw
      //     ,
      //   };
      // },
    }),
  );

  // application-routing

  app.use("/auth", authRouter);

  app.use("/user", userRouter);

  app.use("/post", postRouter);

  app.get(
    "/",

    (
      req: express.Request,

      res: express.Response,

      next: express.NextFunction,
    ): express.Response => {
      return res.send("Hello World");
    },
  );

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });

  app.use(globalErrorHandling);

  // app.get(

  //   "/*dummy",

  //   (

  //     req: express.Request,

  //     res: express.Response,

  //     next: express.NextFunction,

  //   ) => {

  //     res.status(404).json({ message: "Invalid Routing" });

  //   },

  // );
};

export default bootstrap;
