const express = require("express")
const {registerUserController,loginUserController, getMeController, logoutController } = require("../controllers/auth.controller")
const { authMiddleware } = require("../middlewares/auth.middleware")
const router = express.Router()


router.post("/register",registerUserController)
router.post("/login",loginUserController)
router.get("/me",authMiddleware,getMeController)
router.post("/logout",logoutController)
module.exports = router