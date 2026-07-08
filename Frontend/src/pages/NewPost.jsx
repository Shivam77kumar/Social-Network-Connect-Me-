import React, { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { addUserData } from '../Utils/UserSlice'

const NewPost = () => {
  const [caption, setCaption] = useState('')
  const [imgFile, setImgFile] = useState(null)
  const [imgUrl, setImgUrl] = useState('')
  const [loading, setLoading] = useState(false)

  const userData = useSelector(store => store.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    setImgFile(file)
    setImgUrl(URL.createObjectURL(file))
  }

  const handleCreatePost = async () => {
    if (!imgFile) {
      toast.error('Please select an image')
      return
    }

    try {
      setLoading(true)

      const formData = new FormData()
      formData.append('file', imgFile)
      formData.append('upload_preset', 'Connect_Me')

      const cloudinaryRes = await axios.post(
        'https://api.cloudinary.com/v1_1/wwcougfc/image/upload',
        formData
      )

      const imageUrl = cloudinaryRes.data.secure_url || cloudinaryRes.data.url

      const res = await axios.post(
        import.meta.env.VITE_BACKEND_URL + '/post/create',
        {
          caption,
          imageUrl
        },
        {
          withCredentials: true
        }
      )

      dispatch(addUserData({
        ...userData,
        posts: [res.data.post, ...(userData.posts || [])]
      }))

      toast.success('Post created successfully')
      navigate('/profile')
    } catch (error) {
      toast.error(error.response?.data?.err || 'Post creation failed')
      console.log(error.response?.data || error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-black text-grey-400">
      <Navbar />

      <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto flex min-h-full w-full max-w-5xl items-center justify-center">
            <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-white/10 shadow-2xl backdrop-blur-md">
              <div className="h-28 bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-cyan-400" />

              <div className="p-6 sm:p-8">
                <h1 className="text-3xl font-bold text-white">Create Post</h1>
                <p className="mt-2 text-sm text-slate-300">
                  Share a photo with your followers.
                </p>

                <div className="mt-6 space-y-5">
                  <div
                    onClick={() => document.getElementById('postImage').click()}
                    className="flex min-h-72 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/20 bg-black/20 transition hover:border-indigo-400 hover:bg-white/10"
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt="Post preview"
                        className="h-full max-h-[420px] w-full object-cover"
                      />
                    ) : (
                      <div className="px-6 py-16 text-center">
                        <i className="fa-regular fa-image text-4xl text-indigo-200"></i>
                        <p className="mt-3 font-semibold text-white">
                          Choose an image
                        </p>
                        <p className="mt-1 text-sm text-slate-400">
                          Click here to upload your post photo.
                        </p>
                      </div>
                    )}

                    <input
                      id="postImage"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </div>

                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    rows="4"
                    maxLength="100"
                    placeholder="Write a caption..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white placeholder-gray-400 outline-none transition focus:border-indigo-500"
                  />

                  <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <button
                      onClick={() => navigate('/profile')}
                      type="button"
                      className="rounded-xl border border-white/10 px-5 py-3 font-semibold text-slate-200 transition hover:bg-white/10"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={handleCreatePost}
                      disabled={loading}
                      type="button"
                      className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? 'Posting...' : 'Create Post'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default NewPost
