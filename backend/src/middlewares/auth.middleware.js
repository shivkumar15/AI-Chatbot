const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")

const authMiddleware = async(req,res,next)=>{
    try{
        const {token}=req.cookies;

        if(!token){
            return res.status(401).json({
                message:"Unauthorized"
            })
        }

        const decoded = jwt.verify(token,process.env.JWT_SECRET)
        console.log("decoded : ",decoded)
        const user = await userModel.findById(decoded.id)
        console.log("user : ",user)

        req.user=user;
        next()
    }catch(err){
        res.status(500).json({
            error:err
        })
    }
    

}   


module.exports = {
    authMiddleware
}   