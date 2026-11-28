const express = require("express")
const { authMiddleware} = require("../middlewares/auth.middleware")
const { createChatController, getChatsController, getChatMessagesController } = require("../controllers/chat.Controller")
const router = express.Router()

    
router.post("/",authMiddleware,createChatController)
router.get("/",authMiddleware,getChatsController)
router.get("/:chatId/messages",authMiddleware,getChatMessagesController)
module.exports = router