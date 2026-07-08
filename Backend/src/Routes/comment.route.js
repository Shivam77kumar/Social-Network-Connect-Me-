const express = require("express")
const mongoose = require("mongoose")
const { isLoggedIn } = require("../Middlewares/isLoggedin")
const { Post } = require("../Models/post.model")
const { Comment } = require("../Models/comment.model")

const router = express.Router()

router.post("/create-comment", isLoggedIn, async(req, res) => {
    try {
        const { text, postId } = req.body

        if(!text?.trim()) {
            throw new Error("Comment text is required")
        }

        if(!postId) {
            throw new Error("Post id is required")
        }

        if(!mongoose.Types.ObjectId.isValid(postId)) {
            throw new Error("Invalid post id")
        }

        const post = await Post.findById(postId)

        if(!post) {
            throw new Error("Post not found")
        }

        const newComment = await Comment.create({
            text,
            authorId: req.user._id,
            postId
        })

        post.comments.push(newComment._id)
        await post.save()

        await newComment.populate(
            "authorId",
            "username firstname lastname displayPictures"
        )

        res.status(201).json({
            success: true,
            msg: "Comment added",
            data: newComment
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

router.get("/post/:postId", isLoggedIn, async(req, res) => {
    try {
        const { postId } = req.params

        if(!mongoose.Types.ObjectId.isValid(postId)) {
            throw new Error("Invalid post id")
        }

        const comments = await Comment.find({ postId })
            .populate("authorId", "username firstname lastname displayPictures")
            .sort({ createdAt: -1 })

        res.status(200).json({
            success: true,
            comments
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

router.delete("/:id", isLoggedIn, async(req, res) => {
    try {
        const { id } = req.params

        if(!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error("Invalid comment id")
        }

        const comment = await Comment.findById(id)

        if(!comment) {
            throw new Error("Comment not found")
        }

        const post = await Post.findById(comment.postId)

        const isCommentOwner =
            comment.authorId.toString() === req.user._id.toString()

        const isPostOwner =
            post && post.authorId.toString() === req.user._id.toString()

        if(!isCommentOwner && !isPostOwner) {
            throw new Error("You are not authorized to delete this comment")
        }

        await Post.findByIdAndUpdate(comment.postId, {
            $pull: { comments: comment._id }
        })

        await Comment.findByIdAndDelete(comment._id)

        res.status(200).json({
            success: true,
            msg: "Comment deleted successfully"
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

router.patch("/like/:id", isLoggedIn, async(req, res) => {
    try {
        const { id } = req.params
        const userId = req.user._id

        if(!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error("Invalid comment id")
        }

        const comment = await Comment.findById(id)

        if(!comment) {
            throw new Error("Comment not found")
        }

        const alreadyLiked = comment.likes.some((likeId) => {
            return likeId.toString() === userId.toString()
        })

        if(alreadyLiked) {
            comment.likes = comment.likes.filter((likeId) => {
                return likeId.toString() !== userId.toString()
            })
        } else {
            comment.likes.push(userId)
        }

        await comment.save()

        res.status(200).json({
            success: true,
            msg: alreadyLiked ? "Comment unliked" : "Comment liked",
            data: comment
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

module.exports = {
    commentRouter: router
}