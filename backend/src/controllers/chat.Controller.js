const chatModel = require("../models/chat.model")
const messageModel = require("../models/message.model")

const createChatController = async(req,res)=>{
    const {title} = req.body
    const user = req.user

    const chat = await chatModel.create({
        user:user._id,
        title
    })

    res.status(201).json({
        message:"chat created successfully",
        chat:{
            _id:chat._id,
            title:chat.title,
            user:chat.user,
            lastActivity:chat.lastActivity
        },
        
    })
}

const getChatsController = async(req,res)=>{
    try{
        const chats = await chatModel.find({ user: req.user._id }).sort({ updatedAt: -1 });
        res.status(200).json({ chats });
    }catch(err){
        res.status(500).json({ message: err.message });
    }
}

const getChatMessagesController = async(req,res)=>{
    try{
        const { chatId } = req.params;
        const chat = await chatModel.findOne({ _id: chatId, user: req.user._id });
        if(!chat){
            return res.status(404).json({ message: "Chat not found" });
        }
        const messages = await messageModel.find({ chat: chatId }).sort({ createdAt: 1 });
        res.status(200).json({ messages });
    }catch(err){
        res.status(500).json({ message: err.message });
    }
}


module.exports = {
    createChatController,
    getChatsController,
    getChatMessagesController
}