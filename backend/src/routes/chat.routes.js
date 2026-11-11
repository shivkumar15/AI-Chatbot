const express = require("express")
const { authMiddleware} = require("../middlewares/auth.middleware")
const createChatController = require("../controllers/chat.Controller")
const router = express.Router()

    
router.post("/",authMiddleware,createChatController)
module.exports = router