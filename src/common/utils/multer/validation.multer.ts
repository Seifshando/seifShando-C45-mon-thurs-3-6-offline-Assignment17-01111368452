import z from "zod";
import { FileFilterCallback } from "multer";
import { Request } from "express";

export const fileFieldValidation = {
  image: ["image/jpeg", "image/jpg", "image/png"],
  video: ["video/mp4"],
  file: function (validation: string[]) {
    return z.strictObject({
      fieldname: z.string(),
      originalname: z.string(),
      encoding: z.string(),
      mimetype: z
        .enum(Object.values(validation))
        ,
      path: z.string(), // ده اللينك بتاع Cloudinary
      size: z.number(),
      // الفيلدات اللي تحت دي شيلنا منها الـ  أو شيلناها خالص
      // لأن Cloudinary مش بيبعتها دايماً بنفس الشكل
      filename: z.string().optional(),
      destination: z.string().optional(),
    });
  },
};

export const fileFilter = (validation: string[]) => {
  return (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
 
    // if (!validation.includes(file.mimetype)) {
    //   return cb(new BadRequestException("Invalid file format"));
    // }
    return cb(null, true);
  };
};
