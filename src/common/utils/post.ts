import { HydratedDocument } from "mongoose";
import { IUser } from "../interface";
import { AvailiabilityEnum } from "../enum";

export const getAvailiability = (user: HydratedDocument<IUser>) => {
  return [
    { availiability: AvailiabilityEnum.Public },
    { availiability: AvailiabilityEnum.Only_Me, createdBy: user._id },
    {
      availiability: AvailiabilityEnum.Freinds,
      createdBy: { $in: [user._id, ...(user.friends || [])] },
    },
    { tags: { $in: [user._id /*...(user.friends || [])*/] } },
  ];
};
