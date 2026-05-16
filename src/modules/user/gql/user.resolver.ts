import userService, { UserService } from "../user.service";
import { IAuthUser } from "../../../common/types/express.types";
import { IUser } from "../../../common/interface";
import { GqlAuthorization, GQLValidation } from "../../../middleware";
import { endPoint } from "../user.authorization";
import { GQLProfile } from "../user.validation";

export class UserGQLResolver {
    private userService: UserService;
    constructor(){
        this.userService = userService
    }

    Profile = async (parent: unknown, args: { search?: string }, {user}:IAuthUser): Promise<{message: string, data: IUser}> => {
        await GqlAuthorization(endPoint.profile, user)
        await GQLValidation<{ search?: string }>(GQLProfile, args)
        const data = await this.userService.profile(user)
        return {message: `Done`, data};
        }
}

export const userGQLResolver = new UserGQLResolver()