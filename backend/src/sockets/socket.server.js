const {Server}  = require("socket.io")
const cookie = require("cookie")
const jwt = require("jsonwebtoken")
const userModel = require("../models/user.model")
const {generateResponse, generateVector} = require("../services/ai.service")
const messageModel = require("../models/message.model")
const {createMemory,queryMemory} = require("../services/vector.service")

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
            try {
                const [userMessage, vectors] = await Promise.all([
                    messageModel.create({
                        chat:messagePayload.chat,
                        user:socket.user._id,
                        content:messagePayload.content,
                        role:"user"
                    }),
                    generateVector(messagePayload.content)
                ])
                console.log("generated vectors : ", vectors)

                const [memory, chatHistory] = await Promise.all([
                    queryMemory({
                        queryVector: vectors,
                        limit: 3,
                        metadata: {
                            user: socket.user._id.toString()
                        }
                    }),
                    messageModel.find({
                        chat:messagePayload.chat
                    }).sort({createdAt:-1}).limit(20).lean()
                ])

                await createMemory({
                    vectors,
                    messageId: userMessage._id.toString(),
                    metadata:{
                        chat: String(messagePayload.chat),
                        user: socket.user._id.toString(),
                        text: messagePayload.content
                    }
                })

                const stm = chatHistory.reverse().map((item) => ({
                    type: item.role === "user" ? "user_input" : "model_output",
                    content: [{ type: "text", text: item.content }],
                }))

                const ltm = memory.length ? [{
                    type: "user_input",
                    content: [{
                        type: "text",
                        text: `these are some previous messages from the chat, use them to generate a response\n${memory.map(item => item.metadata?.text).filter(Boolean).join("\n")}`
                    }]
                }] : []

                const response = await generateResponse([...ltm, ...stm])

                const responseMessage = await messageModel.create({
                    chat:messagePayload.chat,
                    user:socket.user._id,
                    content:response,
                    role:"model"
                })

                const responseVectors = await generateVector(response)

                await createMemory({
                    vectors: responseVectors,
                    messageId: responseMessage._id.toString(),
                    metadata:{
                        chat: String(messagePayload.chat),
                        user: socket.user._id.toString(),
                        text: response
                    }
                })

                socket.emit("ai-response",{
                    content:response,
                    chat:messagePayload.chat
                })
            } catch (err) {
                console.error("ai-message error:", err);
                socket.emit("ai-error", { message: err.message });
            }
        })
    })
}


module.exports = initSocketServer