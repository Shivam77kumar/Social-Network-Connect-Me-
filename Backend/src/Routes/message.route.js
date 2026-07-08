const express = require("express")
const mongoose = require("mongoose")
const { isLoggedIn } = require("../Middlewares/isLoggedin")
const { Message } = require("../Models/message.model")
const { User } = require("../Models/user.model")

const router = express.Router()

// Send message
router.post("/send/:receiverId", isLoggedIn, async (req, res) => {
    try {
        const { receiverId } = req.params
        const { text } = req.body
        const senderId = req.user._id

        if (!text || !text.trim()) {
            throw new Error("Message text is required")
        }

        if (!mongoose.Types.ObjectId.isValid(receiverId)) {
            throw new Error("Invalid receiver id")
        }

        const receiver = await User.findById(receiverId)
        if (!receiver) {
            throw new Error("Receiver not found")
        }

        const newMessage = await Message.create({
            senderId,
            receiverId,
            text
        })

        res.status(201).json({
            success: true,
            msg: "Message sent successfully",
            message: newMessage
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

// Get chat history with another user
router.get("/history/:otherUserId", isLoggedIn, async (req, res) => {
    try {
        const { otherUserId } = req.params
        const currentUserId = req.user._id

        if (!mongoose.Types.ObjectId.isValid(otherUserId)) {
            throw new Error("Invalid user id")
        }

        const messages = await Message.find({
            $or: [
                { senderId: currentUserId, receiverId: otherUserId },
                { senderId: otherUserId, receiverId: currentUserId }
            ]
        }).sort({ createdAt: 1 })

        res.status(200).json({
            success: true,
            messages
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

module.exports = {
    messageRouter: router
}
