const express = require("express")
const path = require("path")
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

// Serve built frontend in production
const frontendDistPath = path.join(__dirname, "../../frontend/dist")
app.use(express.static(frontendDistPath))
app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
        return res.sendFile(path.join(frontendDistPath, "index.html"))
    }
    next()
})



















module.exports = app