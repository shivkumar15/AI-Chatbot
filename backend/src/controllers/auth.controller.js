const userModel = require("../models/user.model")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")


const registerUserController = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (!fullName || !fullName.firstName || !fullName.lastName || !email || !password) {
            return res.status(400).json({
                message: "All fields are required (fullName.firstName, fullName.lastName, email, password)"
            });
        }

        const isUserExists = await userModel.findOne({ email });

        if (isUserExists) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const hashPassword = await bcrypt.hash(password, 10);
        const user = await userModel.create({
            fullName: {
                firstName: fullName.firstName,
                lastName: fullName.lastName
            },
            email,
            password: hashPassword
        });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.cookie("token", token);

        res.status(201).json({
            message: "user registered successfully",
            user
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const loginUserController = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await userModel.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.cookie("token", token);

        res.status(200).json({
            message: "User logged in successfully",
            user: {
                _id: user._id,
                email: user.email,
                fullName: user.fullName
            }
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getMeController = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    res.status(200).json({
        user: {
            _id: req.user._id,
            email: req.user.email,
            fullName: req.user.fullName
        }
    });
};

const logoutController = async (req, res) => {
    res.clearCookie("token");
    res.status(200).json({ message: "Logged out successfully" });
};

module.exports = {
    registerUserController,
    loginUserController,
    getMeController,
    logoutController
};