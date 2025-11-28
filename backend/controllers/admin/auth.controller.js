import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { AuthService } from "../../services/admin/index.js";

export const login = asyncHandler(async (req, res) => {
    const out = await AuthService.adminLogin(req.body);
    res.json(out);
});
