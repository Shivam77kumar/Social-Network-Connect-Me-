const express = require("express")
const mongoose = require("mongoose")
const { isLoggedIn } = require("../Middlewares/isLoggedin")
const { Post } = require("../Models/post.model")

const router = express.Router()

// Create post
router.post("/create", isLoggedIn, async(req, res) => {
    try {
        const { caption, imageUrl } = req.body

        if(!imageUrl) {
            throw new Error("Image is required!...")
        }

        const newPost = await Post.create({
            caption,
            imageUrl,
            authorId: req.user._id
        })

        req.user.posts.push(newPost._id)
        await req.user.save()

        res.status(201).json({
            success: true,
            msg: "Post created successfully",
            post: newPost
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

// Get logged-in user's posts
router.get("/my-posts", isLoggedIn, async(req, res) => {
    try {
        const posts = await Post.find({ authorId: req.user._id }).populate("comments")
            .sort({ createdAt: -1 })

        res.status(200).json({
            success: true,
            posts
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

// Get feed posts
router.get("/getpost", isLoggedIn, async(req, res) => {
    try {
        const { skip } = req.query
        const foundUser = req.user

        const userId = foundUser._id
        const followingIds = foundUser.following || []

        const posts = await Post.find({
            authorId: { $in: [userId, ...followingIds] }
        }).populate("comments")
            .skip(Number(skip) || 0)
            .limit(10)
            .sort({ createdAt: -1 })
            .populate("authorId", "username firstname lastname displayPictures")
             .populate({
      path: "comments",
      populate: {
      path: "authorId",
      select: "firstname lastname displayPictures username"
     }
     })

        res.status(200).json({
            success: true,
            posts
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

// Get single post
router.get("/:id", isLoggedIn, async(req, res) => {
    try {
        const { id } = req.params

        if(!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error("Invalid post id")
        }

        const post = await Post.findById(id)
            .populate("authorId", "username firstname lastname displayPictures")

        if(!post) {
            throw new Error("Post not found")
        }

        res.status(200).json({
            success: true,
            post
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

// Update post
router.put("/:id", isLoggedIn, async(req, res) => {
    try {
        const { id } = req.params
        const { caption, imageUrl } = req.body

        if(!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error("Invalid post id")
        }

        const post = await Post.findById(id)

        if(!post) {
            throw new Error("Post not found")
        }

        if(post.authorId.toString() !== req.user._id.toString()) {
            throw new Error("You are not authorized to edit this post")
        }

        if(caption !== undefined) {
            post.caption = caption
        }

        if(imageUrl !== undefined) {
            post.imageUrl = imageUrl
        }

        await post.save()

        res.status(200).json({
            success: true,
            msg: "Post updated successfully",
            post
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

// Delete post
router.delete("/:postId", isLoggedIn, async(req, res) => {
    try {
        const { postId } = req.params

        if(!mongoose.Types.ObjectId.isValid(postId)) {
            throw new Error("Invalid post id")
        }

        const post = await Post.findById(postId)

        if(!post) {
            throw new Error("Post not found")
        }

        if(post.authorId.toString() !== req.user._id.toString()) {
            throw new Error("You are not authorized to delete this post")
        }

        await Post.findByIdAndDelete(postId)

        req.user.posts = req.user.posts.filter((item) => {
            const savedPostId = item._id ? item._id.toString() : item.toString()
            return savedPostId !== postId
        })

        await req.user.save()

        res.status(200).json({
            success: true,
            msg: "Post deleted successfully"
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

// Like / unlike post
router.patch("/like/:postId", isLoggedIn, async(req, res) => {
    try {
        const { postId } = req.params

        if(!mongoose.Types.ObjectId.isValid(postId)) {
            throw new Error("Invalid post id")
        }

        const post = await Post.findById(postId)

        if(!post) {
            throw new Error("Post not found")
        }

        const userId = req.user._id

        const alreadyLiked = post.likes.some((id) => {
            return id.toString() === userId.toString()
        })

        let updatedPost
        if(alreadyLiked) {
            updatedPost = await Post.findByIdAndUpdate(postId, {
                $pull: { likes: userId }
            }, { new: true })

            return res.status(200).json({
                success: true,
                msg: "Post disliked successfully",
                likes: updatedPost.likes
            })
        }

        updatedPost = await Post.findByIdAndUpdate(postId, {
            $addToSet: { likes: userId }
        }, { new: true })

        res.status(200).json({
            success: true,
            msg: "Post liked successfully",
            likes: updatedPost.likes
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

module.exports = {
    postRouter: router
}