import { Router } from 'express'
import { login, signup, verifyOtp } from './auth.service.js';
import { successResponse } from '../../common/index.js';
const router = Router();

router.post("/signup", async (req, res, next) => {
    const result = await signup(req.body)

    return successResponse({ res, status: 201, message: "Done please verify your email using Otp", data: result })
})

router.post("/login", async (req, res, next) => {
    const result = await login(req.body)
    return successResponse({ res, data: result })
})

router.post('/verifyOtp', async (req, res, next) => {  
    const user = await verifyOtp(req.body)
    return successResponse({ res, message:"OTP verified successfully",data: user })
})

export default router