const {Server}  = require("socket.io")
const cookie = require("cookie")
const jwt = require("jsonwebtoken")
const userModel = require("../models/user.model")
const {generateResponse} = require("../services/ai.service")
const messageModel = require("../models/message.model")
const initSocketServer = (httpServer)=>{

    const io = new Server(httpServer,{})

    /////middleware
    io.use(async(socket,next)=>{
        
        const cookies = cookie.parseCookie(socket.handshake.headers?.cookie || "");
        // console.log("socket connection cookies : ",cookies)

        if(!cookies.token){
            return next(new Error("Authentication error : No token provided"))
        }

        try{
            const decoded = jwt.verify(cookies.token,process.env.JWT_SECRET)

            const user = await userModel.findById(decoded.id)

            socket.user = user
            next()
        }catch(err){
            next(new Error("Authentication error : Invalid token"))
        }
    })

    io.on("connection", (socket) =>{
        // console.log("New socket connection :",socket.id)

        socket.on("ai-message",async(messagePayload)=>{
            // console.log(messagePayload)

            await messageModel.create({
                chat:messagePayload.chat,
                user:socket.user._id,
                content:messagePayload.content,
                role:"user"
            })

            const chatHistory = await messageModel.find({
                chat:messagePayload.chat
            })

            const response = await generateResponse(chatHistory.map((item) => ({
                type: item.role === "user" ? "user_input" : "model_output",
                content: [{ type: "text", text: item.content }],
                })))

            await messageModel.create({
                chat:messagePayload.chat,
                user:socket.user._id,
                content:response,
                role:"model"
            })

           

            // console.log(chatHistory.map((item)=>{return{
            //     role:item.role,
            //     parts: [{ text: item.content }],
            // }}))    chatHistory.parts[0].text

           
            socket.emit("ai-response",{
                content:response,
                chat:messagePayload.chat
            })
        })
    })
}


module.exports = initSocketServer