const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,        // normalize to lowercase
        trim: true,             // strip whitespace
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']  // basic regex validation
    },
    fullName:{
        firstName:{
            type:String,
            required:true,
            trim:true
        },
        lastName :{
            type:String,
            required:true,
            trim:true
        }
    },
    password:{
        type:String,
        required:true,
       
    }
},{
    timestamps:true
});

const userModel = mongoose.model("user",userSchema)

module.exports = userModel