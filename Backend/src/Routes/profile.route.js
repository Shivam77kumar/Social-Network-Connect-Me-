const express=require("express")
const router=express.Router()
const { User } = require("../Models/user.model")
const validator= require("validator")

const { isLoggedIn }=require("../Middlewares/isLoggedin")

router.put("/complete",isLoggedIn,async(req,res)=>{

    try {

          const { firstname,lastname,dateOfBirth,gender,displayPictures,bio }= req.body
    const foundUser=req.user

    if(!firstname || !lastname || !dateOfBirth || !gender){

        throw new Error("please enter firstname,lastname ,dateOfBirth and gender...")
    }

    if(!validator.isDate(dateOfBirth)){

        throw new Error("please enter a valid date...")
    }

    foundUser.firstname=firstname,
    foundUser.lastname=lastname,
    foundUser.bio=bio,
    foundUser.gender=gender,
    foundUser.dateOfBirth=dateOfBirth,
    foundUser.displayPictures=displayPictures
    foundUser.isCompletedProfile=true

    await foundUser.save()
    await foundUser.populate("following", "username firstname lastname displayPictures")

    res.status(200).json({
        success:true,
        msg :"profile updated",
        data:{
            _id:foundUser._id,
            email:foundUser.email,
            username:foundUser.username,
            firstname:foundUser.firstname,
            lastname:foundUser.lastname,
            bio:foundUser.bio,
            gender:foundUser.gender,
            dateOfBirth:foundUser.dateOfBirth,
            displayPictures:foundUser.displayPictures,
            followers:foundUser.followers,
            following:foundUser.following,
            posts:foundUser.posts
        }
    })
        
    } catch (error) {

        res.status(400).json({
            err:error.message
        })
        
    }
})

router.patch("/edit",isLoggedIn,async(req,res)=>{

    try {

         const{ firstname,lastname,displayPictures,bio }=req.body
         

    if(!firstname || !lastname || !displayPictures || !bio){

        throw new Error("please enter data")
    }

    const loggedInUser=req.user

    loggedInUser.firstname=firstname,
    loggedInUser.lastname=lastname,
    loggedInUser.displayPictures=displayPictures,
    loggedInUser.bio=bio

    await loggedInUser.save()
    await loggedInUser.populate("following", "username firstname lastname displayPictures")

    res.status(200).json({
        success:true,
        msg:"succesfully updated..",
        data:{
            _id:loggedInUser._id,
             email:loggedInUser.email,
            username:loggedInUser.username,
            firstname:loggedInUser.firstname,
            lastname:loggedInUser.lastname,
            bio:loggedInUser.bio,
            gender:loggedInUser.gender,
            dateOfBirth:loggedInUser.dateOfBirth,
            displayPictures:loggedInUser.displayPictures,
            followers:loggedInUser.followers,
            following:loggedInUser.following,
            posts:loggedInUser.posts,
            isCompletedProfile: loggedInUser.isCompletedProfile
        }
    })

        
    } catch (error) {

        res.status(400).json({

            err:error.message
        })
        
    }
})

router.patch("/edit/dp",isLoggedIn,async(req,res)=>{


    try {

        const loggedInUser=req.user
         const {displayPictures}=req.body


    loggedInUser.displayPictures=displayPictures

    await loggedInUser.save()
    await loggedInUser.populate("following", "username firstname lastname displayPictures")


    res.json({
        success:true,
        msg:"dp updated",
        data:{
            _id:loggedInUser._id,
              email:loggedInUser.email,
            username:loggedInUser.username,
            firstname:loggedInUser.firstname,
            lastname:loggedInUser.lastname,
            bio:loggedInUser.bio,
            gender:loggedInUser.gender,
            dateOfBirth:loggedInUser.dateOfBirth,
            displayPictures:loggedInUser.displayPictures,
            followers:loggedInUser.followers,
            following:loggedInUser.following,
            posts:loggedInUser.posts,
            isCompletedProfile: loggedInUser.isCompletedProfile

        }
    })
        
    } catch (error) {
        res.status(400).json({
            err:error.message
        })
    }
       
   
})

router.get("/search", isLoggedIn, async(req, res) => {
    try {
        const { username, skip } = req.query
        const limit = 5
        const skipCount = Number(skip) || 0

        if(!username || !username.trim()) {
            return res.status(200).json({
                success: true,
                users: [],
                hasMore: false
            })
        }

        const searchRegex = new RegExp(username.trim(), "i")

        const users = await User.find({
            _id: { $ne: req.user._id },
            $or: [
                { username: searchRegex },
                { firstname: searchRegex },
                { lastname: searchRegex }
            ]
        }).select("username firstname lastname displayPictures")
          .skip(skipCount)
          .limit(limit + 1)

        const hasMore = users.length > limit

        res.status(200).json({
            success: true,
            users: users.slice(0, limit),
            hasMore
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            err: error.message
        })
    }
})

router.get("/user/:username", isLoggedIn, async(req, res) => {
    try {
        const { username } = req.params

        const user = await User.findOne({ username })
            .select("username firstname lastname displayPictures bio followers following posts")
            .populate({
                path: "posts",
                select: "caption imageUrl likes comments createdAt",
                options: { sort: { createdAt: -1 } }
            })

        if(!user) {
            throw new Error("User not found")
        }

        const isFollowing = req.user.following.some((userId) => {
            return userId.toString() === user._id.toString()
        })

        res.status(200).json({
            success: true,
            user,
            isFollowing
        })

    } catch (error) {
        res.status(404).json({
            success: false,
            err: error.message
        })
    }
})


router.patch("/follow/:userId",isLoggedIn,async(req,res)=>{
    try 
    {
        const {userId} = req.params
        const foundUser = req.user

        const targetUser = await User.findById(userId)

        if(!targetUser)
        {
            throw new Error("User not found")
        }

        if(targetUser._id.toString() == foundUser._id.toString())
        {
            throw new Error("You cannot follow yourself")
        }
        const alreadyFollowing = foundUser.following.some(user => user.toString() == userId)

        if(alreadyFollowing)
        {
            foundUser.following = foundUser.following.filter((user)=>{
                return user.toString() !== userId
            })

            targetUser.followers = targetUser.followers.filter((user)=>{
                return user.toString() !== foundUser._id.toString()
            })

            await foundUser.save()
            await targetUser.save()

            return  res.status(200).json({
                success : true,
                msg : "User unfollowed Successfully",
                isFollowing: false
            })
        }
        foundUser.following.push(targetUser._id)
        targetUser.followers.push(foundUser._id)

        await foundUser.save()
        await targetUser.save()

        res.status(200).json({
            success : true,
            msg : "user followed Successfully",
            isFollowing: true
        })


    } 
    catch (error) 
    {
        res.status(400).json({
            success : false,
            msg : error.message
        })
    }
})


module.exports={
  profileRouter: router
}
