require("dotenv").config();
const cookieParser=require("cookie-parser")

const express = require("express")
const mongoose = require("mongoose")
const cors=require("cors")
const { commentRouter } = require("./Routes/comment.route")
const { messageRouter } = require("./Routes/message.route")

const {authRouter} = require("./Routes/auth.route");
const { profileRouter } = require("./Routes/profile.route");
const { postRouter } = require("./Routes/post.route")
 
const app=express()

app.use(cors({
    origin: "http://localhost:5173",
    credentials:true
}))
app.use(cookieParser())
app.use(express.json())
app.use("/api/auth",authRouter)
app.use("/api/profile",profileRouter)
app.use("/api/post",postRouter)
app.use("/api/comment", commentRouter)
app.use("/api/message", messageRouter)
app.use((req, res) => {
    res.status(404).json({
        err : "Not found"
    })
})

mongoose.connect(process.env.MONGO_URL)
.then(()=>{
    console.log("DB Connected")

    app.listen(process.env.PORT || 8080,()=>{
             console.log("Server Running")
    })
})
.catch((err)=>{

    console.log(err.message)
})