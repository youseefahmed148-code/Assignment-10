import {
    ProviderEnum, ConflictException,
    sendOTP, NotFoundException, UnauthorizedException, compareHash,
    decrypt, encrypt, generateHash, generateOtp, compareOTP
} from "../../common/index.js";

import { UserModel, findOne, updateOne, createOne } from "../../DB/index.js";

export const signup = async (inputs) => {
    const { username, email, password, phone } = inputs;
    const checkUserExist = await findOne({
        model: UserModel,
        filter: { email },
        select: 'email',
        option: {}
    });
    if (checkUserExist) {
        return ConflictException({ message: 'Email Exist' })
    }
    const otp = generateOtp();
    const user = await createOne({
        model: UserModel,
        data: [{
            username,
            email,
            password: await generateHash({ plainText: password }),
            phone: await encrypt(phone),
            otp,
            otpExpiration: Date.now() + 600000,
            provider: ProviderEnum.System
        }]
    })
    await sendOTP(email, otp);
    return user
}

export const login = async (inputs) => {
    const { email, password } = inputs;
    const account = await findOne(
        {
            model: UserModel,
            filter: { email },
            select: '',
            option: {
                lean: true,
            }
        }
    );
    if (!account) {
        return NotFoundException({ message: 'invalid login credentials or invalid login approach' })
    }
    let match = await compareHash({ plainText: password, cipherText: account.password })
    if (!match) {
        return NotFoundException({ message: 'invalid login credentials or invalid login approach' })
    }
    account.phone = await decrypt(account.phone)
    return account
}

export const verifyOtp = async (inputs) => {
    const { email, otp } = inputs;
    const user = await findOne({ model: UserModel, filter: { email } });
    if (!user) {
        return NotFoundException({ message: 'User Not Found' })
    }
    if (!await compareOTP(otp, user.otp)) {
        return UnauthorizedException({ message: "Invalid Otp " })
    }
    if (Date.now() > user.otpExpiration) {
        return UnauthorizedException({ message: "Failed to verify Otp" });
    }
    user.otp = undefined;
    user.otpExpiration = undefined;
    await user.save();
    return user
} 