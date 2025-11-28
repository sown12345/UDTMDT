import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { ClientAuthService } from "../../services/client/index.js";

// POST /client/auth/register
export const register = asyncHandler(async (req, res) => {
    const out = await ClientAuthService.register(req.body);
    res.status(201).json(out);
});

// POST /client/auth/login
export const login = asyncHandler(async (req, res) => {
    const out = await ClientAuthService.login(req.body);
    res.json(out);
});

// GET /client/auth/profile  (cần checkLoginCustomer)
export const getProfile = asyncHandler(async (req, res) => {
    const customerId = req.user?._id; // set bởi middleware
    const out = await ClientAuthService.getProfile(customerId);
    res.json(out);
});

// PATCH /client/auth/profile  (cần checkLoginCustomer)
export const updateProfile = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const out = await ClientAuthService.updateProfile(customerId, req.body);
    res.json(out);
});

// PATCH /client/auth/password  (cần checkLoginCustomer)
export const changePassword = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const out = await ClientAuthService.changePassword(customerId, req.body);
    res.json(out);
});
