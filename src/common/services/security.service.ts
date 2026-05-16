import { compareHash, decryption, encryption, generateHash } from "../utils";

class SecurityServices {

    constructor(){}

    generateHash = generateHash
    compareHash = compareHash
    encryption = encryption
    decryption = decryption
}

export default SecurityServices