import React, { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import PostModal from '../components/PostModal'
import { addUserData } from '../Utils/UserSlice'

const ViewProfile = () => {
  const { username } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const loggedInUser = useSelector(store => store.user)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [followLoading, setFollowLoading] = useState(false)
  const [isFollowing, setIsFollowing] = useState(false)
  const [error, setError] = useState('')
  const [selectedPost, setSelectedPost] = useState(null)

  useEffect(() => {
    async function getUserData() {
      try {
        setLoading(true)
        setError('')

        const res = await axios.get(
          import.meta.env.VITE_BACKEND_URL + `/profile/user/${username}`,
          {
            withCredentials: true
          }
        )

        setUser(res.data.user)
        setIsFollowing(res.data.isFollowing)
      } catch (error) {
        setError(error.response?.data?.err || 'User not found')
      } finally {
        setLoading(false)
      }
    }

    getUserData()
  }, [username])

  const handleFollow = async () => {
    try {
      setFollowLoading(true)

      const res = await axios.patch(
        import.meta.env.VITE_BACKEND_URL + `/profile/follow/${user._id}`,
        {},
        {
          withCredentials: true
        }
      )

      const nextIsFollowing = res.data.isFollowing

      setIsFollowing(nextIsFollowing)
      setUser({
        ...user,
        followers: nextIsFollowing
          ? [...(user.followers || []), 'current-user']
          : (user.followers || []).slice(0, -1)
      })
      dispatch(addUserData({
        ...loggedInUser,
        following: nextIsFollowing
          ? [...(loggedInUser.following || []), {
              _id: user._id,
              username: user.username,
              firstname: user.firstname,
              lastname: user.lastname,
              displayPictures: user.displayPictures
            }]
          : (loggedInUser.following || []).filter((item) => {
              const followingId = item._id || item
              return followingId.toString() !== user._id.toString()
            })
      }))

      toast.success(nextIsFollowing ? 'Followed successfully' : 'Unfollowed successfully')
    } catch (error) {
      toast.error(error.response?.data?.msg || 'Something went wrong')
    } finally {
      setFollowLoading(false)
    }
  }

  const handleUpdatePost = (postId, updatedFields) => {
    if (!user) return

    const updatedPosts = (user.posts || []).map((p) => {
      if (p._id === postId) {
        return {
          ...p,
          ...updatedFields,
          comments: updatedFields.comments || p.comments
        }
      }
      return p
    })

    setUser({
      ...user,
      posts: updatedPosts
    })

    if (selectedPost && selectedPost._id === postId) {
      setSelectedPost({
        ...selectedPost,
        ...updatedFields,
        comments: updatedFields.comments || selectedPost.comments
      })
    }
  }

  const fullName = `${user?.firstname || ''} ${user?.lastname || ''}`.trim() || user?.username
  const followers = user?.followers || []
  const following = user?.following || []
  const posts = user?.posts || []

  const avatar =
    user?.displayPictures ||
    'https://img.magnific.com/premium-vector/silver-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4195.jpg?semt=ais_hybrid&w=740&q=80'

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-black text-slate-300">
      <Navbar />

      <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto w-full max-w-5xl">
            {loading ? (
              <div className="rounded-3xl border border-white/10 bg-white/10 px-6 py-16 text-center text-white shadow-2xl backdrop-blur-md">
                Loading profile...
              </div>
            ) : error ? (
              <div className="rounded-3xl border border-white/10 bg-white/10 px-6 py-16 text-center text-white shadow-2xl backdrop-blur-md">
                <h1 className="text-2xl font-bold">{error}</h1>
                <button
                  onClick={() => navigate('/profile')}
                  className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500"
                >
                  Back to Profile
                </button>
              </div>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/10 shadow-2xl backdrop-blur-md">
                <div className="h-36 bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-cyan-400" />

                <div className="px-6 pb-8 sm:px-10">
                  <div className="-mt-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                      <img
                        src={avatar}
                        alt={fullName}
                        className="h-28 w-28 rounded-full border-4 border-slate-950 object-cover shadow-xl"
                      />

                      <div className="pb-1 text-white">
                        <h1 className="text-3xl font-bold leading-tight">
                          {fullName}
                        </h1>

                        <p className="mt-1 text-sm font-medium text-indigo-200">
                          @{user.username}
                        </p>

                        <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-200">
                          {user.bio || 'No bio added yet.'}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleFollow}
                      disabled={followLoading}
                      className={
                        "rounded-xl px-5 py-3 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 " +
                        (isFollowing
                          ? "bg-white/10 hover:bg-white/20"
                          : "bg-indigo-600 hover:bg-indigo-500")
                      }
                    >
                      {followLoading ? 'Please wait...' : isFollowing ? 'Unfollow' : 'Follow'}
                    </button>
                  </div>

                  <div className="mt-8 grid grid-cols-3 overflow-hidden rounded-2xl border border-white/10 bg-black/20 text-white">
                    <div className="border-r border-white/10 p-4 text-center">
                      <p className="text-2xl font-bold">{followers.length}</p>
                      <p className="mt-1 text-sm text-slate-300">Followers</p>
                    </div>

                    <div className="border-r border-white/10 p-4 text-center">
                      <p className="text-2xl font-bold">{following.length}</p>
                      <p className="mt-1 text-sm text-slate-300">Following</p>
                    </div>

                    <div className="p-4 text-center">
                      <p className="text-2xl font-bold">{posts.length}</p>
                      <p className="mt-1 text-sm text-slate-300">Posts</p>
                    </div>
                  </div>

                  <div className="mt-8 text-white">
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-xl font-bold">Posts</h2>

                      <span className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-300">
                        {posts.length || 'No'} posts
                      </span>
                    </div>

                    {posts.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 px-6 py-12 text-center">
                        <h3 className="text-lg font-semibold">No posts yet</h3>
                      </div>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.map((item) => (
                          <div
                            key={item._id}
                            onClick={() => setSelectedPost({
                              ...item,
                              authorId: {
                                _id: user._id,
                                username: user.username,
                                firstname: user.firstname,
                                lastname: user.lastname,
                                displayPictures: user.displayPictures
                              }
                            })}
                            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/20 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-white/10 hover:shadow-2xl cursor-pointer"
                          >
                            <img
                              src={item.imageUrl}
                              alt={item.caption || 'Post'}
                              className="h-48 w-full object-cover transition duration-300 group-hover:scale-105"
                            />

                            {/* Hover Overlay */}
                            <div className="absolute inset-0 flex items-center justify-center gap-6 bg-black/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                              <div className="flex items-center gap-2 text-white">
                                <i className="fa-solid fa-heart text-xl"></i>
                                <span className="font-bold">{item.likes?.length || 0}</span>
                              </div>
                              <div className="flex items-center gap-2 text-white">
                                <i className="fa-solid fa-comment text-xl"></i>
                                <span className="font-bold">{item.comments?.length || 0}</span>
                              </div>
                            </div>

                            <div className="p-4">
                              <p className="break-words text-slate-100 line-clamp-1">
                                {item.caption || 'No caption'}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {selectedPost && (
        <PostModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onUpdatePost={handleUpdatePost}
        />
      )}
    </div>
  )
}

export default ViewProfile
