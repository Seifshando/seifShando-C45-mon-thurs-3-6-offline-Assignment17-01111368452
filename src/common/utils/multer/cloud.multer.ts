import { type Request } from "express";
import multer from "multer";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { StorageAproachEnum } from "../../enum";
import { fileFilter } from "./validation.multer";

export const cloudFileUpload = ({
  storageAproach = StorageAproachEnum.Memory,
  validation = [],
  maxSize = 2,
}: {
  storageAproach?: StorageAproachEnum;
  validation?: string[];
  maxSize?: number;
}) => {
  // const storage = multer.memoryStorage();

  const storage =
    storageAproach == StorageAproachEnum.Memory
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination: function (
            req: Request,
            file: Express.Multer.File,
            callback: (error: Error | null, destination: string) => void,
          ) {
            callback(null, tmpdir());
          },
          filename: function (
            req: Request,
            file: Express.Multer.File,
            callback: (error: Error | null, destination: string) => void,
          ) {
            callback(null, `${randomUUID()}__${file.originalname}`);
          },
        });
  return multer({
    fileFilter: fileFilter(validation),
    storage,
    limits: { fileSize: maxSize * 1024 * 1024 },
  });
};
