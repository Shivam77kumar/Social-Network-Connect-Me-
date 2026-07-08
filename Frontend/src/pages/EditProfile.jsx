import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { addUserData } from '../Utils/UserSlice'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const EditProfile = () => {
  const userData = useSelector(store => store.user)
  const dispatch = useDispatch()

  const [profileData, setProfileData] = useState({
    firstname: '',
    lastname: '',
    bio: ''
  })

  const [imgUrl, setImgUrl] = useState('')
  const [imgFile, setImgFile] = useState(null)
  const [cloudinaryUrl, setCloudinaryUrl] = useState('')
  const nav=useNavigate()

  useEffect(() => {
    setProfileData({
      firstname: userData.firstname || '',
      lastname: userData.lastname || '',
      bio: userData.bio || ''
    })

    setImgUrl(userData.displayPictures || '')
    setCloudinaryUrl(userData.displayPictures || '')
  }, [userData])

  useEffect(() => {
    if (!imgFile) return

    async function uploadImage() {
      try {
        const formData = new FormData()
        formData.append('file', imgFile)
        formData.append('upload_preset', 'Socially')

        const res = await axios.post(
          'https://api.cloudinary.com/v1_1/derddgaed/image/upload',
          formData
        )

        setCloudinaryUrl(res.data.secure_url || res.data.url)
      } catch (error) {
        toast.error('Image upload failed')
        console.log(error.response?.data || error.message)
      }
    }

    uploadImage()
  }, [imgFile])

  const handleChange = (e) => {
    const { name, value } = e.target

    setProfileData({
      ...profileData,
      [name]: value
    })
  }

  const handleSubmit = async () => {
    try {
      if (!profileData.firstname || !profileData.lastname || !profileData.bio) {
        toast.error('Please fill all fields')
        return
      }

      const res = await axios.patch(
        import.meta.env.VITE_BACKEND_URL + '/profile/edit',
        {
          ...profileData,
          displayPictures: cloudinaryUrl
        },
        {
          withCredentials: true
        }
      )

      dispatch(addUserData(res.data.data))
      toast.success('Profile updated successfully')
       nav("/home")
    } catch (error) {
      toast.error(error.response?.data?.err || 'Profile update failed')
      console.log(error.response?.data || error.message)
    }
  }

  return (
  <div className="h-screen overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-black text-grey-400">
    <Navbar />

    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      <Sidebar />

      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto flex min-h-full w-full max-w-5xl items-center justify-center">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/10 p-8 shadow-2xl backdrop-blur-md">
            <h1 className="mb-8 text-center text-3xl font-bold text-white">
              Edit Profile
            </h1>

            <div className="space-y-5">
              <div
                onClick={() => document.getElementById('profilePic').click()}
                className="mx-auto h-28 w-28 cursor-pointer overflow-hidden rounded-full border-4 border-white/20 bg-white/10 shadow-lg transition hover:border-indigo-400"
              >
                <img
                  src={
                    imgUrl ||
                    'https://img.magnific.com/premium-vector/silver-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4195.jpg?semt=ais_hybrid&w=740&q=80'
                  }
                  alt="Profile"
                  className="h-full w-full object-cover"
                />

                <input
                  id="profilePic"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (!file) return

                    setImgFile(file)
                    setImgUrl(URL.createObjectURL(file))
                  }}
                />
              </div>

              <input
                name="firstname"
                value={profileData.firstname}
                onChange={handleChange}
                type="text"
                placeholder="First name"
                className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white placeholder-gray-400 outline-none transition focus:border-indigo-500"
              />

              <input
                name="lastname"
                value={profileData.lastname}
                onChange={handleChange}
                type="text"
                placeholder="Last name"
                className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white placeholder-gray-400 outline-none transition focus:border-indigo-500"
              />

              <textarea
                name="bio"
                value={profileData.bio}
                onChange={handleChange}
                rows="4"
                maxLength="50"
                placeholder="Bio"
                className="w-full resize-none rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white placeholder-gray-400 outline-none transition focus:border-indigo-500"
              />

              <button
                onClick={handleSubmit}
                type="button"
                className="w-full cursor-pointer rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-500"
              >
                Save Changes
              </button>

              <button className='bg-red-500 w-full p-3 font-medium rounded-2xl transition-all hover:bg-red-400 cursor-pointer text-white'
              onClick={()=>{
                   nav("/profile")
              }}>Cancel</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
)}

export default EditProfile
