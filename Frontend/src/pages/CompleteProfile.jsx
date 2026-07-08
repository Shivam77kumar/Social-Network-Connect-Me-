import React, { useEffect, useState } from 'react'
import axios from 'axios'
import toast from "react-hot-toast"
import { useNavigate } from "react-router-dom"
import { useDispatch } from 'react-redux'
import { addUserData } from "../Utils/UserSlice"

const CompleteProfile = () => {
  const [profileData, setProfileData] = useState({
    firstname: "",
    lastname: "",
    dateOfBirth: "",
    gender: "",
    bio: ""
  })

  const handleChange = (e) => {
    const { name, value } = e.target

    setProfileData({
      ...profileData,
      [name]: value
    })
  }
  const[imgUrl,setImgUrl]=useState("")
  const[imgFile,setImgFile]=useState(null)
  const[cloudinaryUrl,setCloudinaryUrl]=useState("")
  const nav=useNavigate()
  const dispatch=useDispatch()

  useEffect(()=>{

    if(!imgUrl && !imgFile) return 

    const formData=new FormData()
    formData.append("file",imgFile)
    formData.append("upload_preset","Connect_Me")

    async function ImageUpload(){

     const res=  await axios.post("https://api.cloudinary.com/v1_1/wwcougfc/image/upload", formData)
      
       setCloudinaryUrl(res.data.url || res.data.secure_url)
    }
    ImageUpload()
}, [imgUrl, imgFile])
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-black flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-md border border-white/10 rounded-3xl p-8 shadow-2xl">
        <h1 className="text-3xl font-bold text-white text-center mb-8">
          Complete Your Profile
        </h1>

        <div className="space-y-5">

                  <div  onClick={()=>{

                          document.getElementById("fileIp").click()
                      }}
                  className="mx-auto h-28 w-28 overflow-hidden rounded-full border-4 border-white/20 bg-white/10 shadow-lg cursor-pointer">
                     
                     <input onChange={(e)=>{

                         const tempUrl=URL.createObjectURL(e.target.files[0])
                         setImgUrl(tempUrl)
                         setImgFile(e.target.files[0])
                     }}
                     id='fileIp' type="file" style={{display:"none"}} />
                      <img
                          src={imgUrl || "https://img.magnific.com/premium-vector/silver-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4195.jpg?semt=ais_hybrid&w=740&q=80"}
                          alt="Default profile avatar"
                          className="h-full w-full object-cover"
                      />
                  </div>

          <input name="firstname" value={profileData.firstname} onChange={handleChange} type="text" placeholder="First name" className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder-gray-400 outline-none" />

          <input name="lastname" value={profileData.lastname} onChange={handleChange} type="text" placeholder="Last name" className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder-gray-400 outline-none" />

          <input name="dateOfBirth" value={profileData.dateOfBirth} onChange={handleChange} type="date" className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white outline-none" />

          <select name="gender" value={profileData.gender} onChange={handleChange} className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white outline-none">
            <option value="" className="text-black">Select gender</option>
            <option value="male" className="text-black">Male</option>
            <option value="female" className="text-black">Female</option>
            <option value="others" className="text-black">Others</option>
          </select>

          <textarea name="bio" value={profileData.bio} onChange={handleChange} rows="4" maxLength="50" placeholder="Bio" className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder-gray-400 outline-none resize-none" />

          <button onClick={async()=>{

              if(!profileData.firstname|| !profileData.lastname|| !profileData.dateOfBirth || !profileData.gender ){

                    toast.error("Please enter all ther required fields...")
                    return
              }
            try {
              const res = await axios.put(import.meta.env.VITE_BACKEND_URL + "/profile/complete", {
                ...profileData,
                displayPictures: cloudinaryUrl
              }, {
                withCredentials: true
              })
              dispatch(addUserData(res.data.data))
              nav("/home")
            } catch (error) {
              console.log(error.response?.data)
              toast.error(error.response?.data?.err || "Profile update failed")
            }
          }}
          type="button" className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition">
            Save Profile
          </button>
        </div>
      </div>
    </div>
  )
}

export default CompleteProfile