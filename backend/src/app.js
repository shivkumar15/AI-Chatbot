const express = require("express")
const cookieParser = require("cookie-parser")



/*Routes*/
const authRoutes = require("./routes/auth.route")
const chatRoutes =require("../src/routes/chat.routes")
const app = express()

// middlwares
app.use(express.json())
app.use(cookieParser())


// Using routes
app.use("/api/auth",authRoutes)
app.use("/api/chat",chatRoutes)



















module.exports = app