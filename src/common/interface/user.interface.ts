import { Types } from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../enum";

export interface IUser {
    username?: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
    slug: string
    
    
    prpfilePicture?: string;
    prpfileCoverPicture?: string[];
    gender?: GenderEnum;
    role?: RoleEnum;
    provider?: ProviderEnum;
    changeCredentialTime?: Date;
    DOB?:Date;
    confirmEmail?:Date
    createdAt?:Date 
    updateddAt?:Date 
    deletedAt?:Date 
    restoredAt?:Date 
    friends?: IUser[] | Types.ObjectId[];

    // confirmPassword: string;
}