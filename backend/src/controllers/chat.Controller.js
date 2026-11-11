const chatModel = require("../models/chat.model")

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


module.exports = createChatController