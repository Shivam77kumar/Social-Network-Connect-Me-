const jwt=require("jsonwebtoken")

const { User } = require("../Models/user.model")

const isLoggedIn=async(req,res,next)=>{

    try {

         const { token } = req.cookies

    const decoded=jwt.verify(token,process.env.JWT_SECRET_KEY)

    const foundUser=await User.findById(decoded.id).populate("posts")

    if(!foundUser){

        throw new Error("please login first..")
    }

    req.user=foundUser
    next()
        
    } catch (error) {
        res.status(400).json({
            err:error.message
        })
    }  
}

module.exports={
    isLoggedIn
}