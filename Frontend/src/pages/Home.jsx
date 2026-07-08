import React, { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import PostModal from '../components/PostModal'
import { useSelector } from 'react-redux'

const Home = () => {
  const loggedInUser = useSelector(store => store.user)
  const [feedPosts, setFeedPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [skip, setSkip] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [selectedPost, setSelectedPost] = useState(null)

  const fetchFeed = async (currentSkip, isLoadMore = false) => {
    try {
      if (isLoadMore) setLoadingMore(true)
      else setLoading(true)

      const res = await axios.get(
        import.meta.env.VITE_BACKEND_URL + `/post/getpost`,
        {
          params: { skip: currentSkip },
          withCredentials: true
        }
      )

      if (res.data.success) {
        const newPosts = res.data.posts || []
        if (isLoadMore) {
          setFeedPosts(prev => [...prev, ...newPosts])
        } else {
          setFeedPosts(newPosts)
        }

        if (newPosts.length < 10) {
          setHasMore(false)
        } else {
          setHasMore(true)
        }
      }
    } catch (error) {
      toast.error('Failed to load feed posts')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  useEffect(() => {
    fetchFeed(0, false)
  }, [])

  const handleLoadMore = () => {
    const nextSkip = skip + 10
    setSkip(nextSkip)
    fetchFeed(nextSkip, true)
  }

  const handleUpdatePost = (postId, updatedFields) => {
    setFeedPosts(prev =>
      prev.map(p => {
        if (p._id === postId) {
          return {
            ...p,
            ...updatedFields,
            comments: updatedFields.comments || p.comments
          }
        }
        return p
      })
    )

    if (selectedPost && selectedPost._id === postId) {
      setSelectedPost({
        ...selectedPost,
        ...updatedFields,
        comments: updatedFields.comments || selectedPost.comments
      })
    }
  }

  const handleLikeToggle = async (postId, e) => {
    e.stopPropagation()
    try {
      const res = await axios.patch(
        import.meta.env.VITE_BACKEND_URL + `/post/like/${postId}`,
        {},
        { withCredentials: true }
      )
      if (res.data.success) {
        handleUpdatePost(postId, { likes: res.data.likes })
        toast.success(res.data.msg)
      }
    } catch (error) {
      toast.error(error.response?.data?.err || 'Failed to toggle like')
    }
  }

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-black text-slate-300">
      <Navbar />
      <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
        <Sidebar />
        
        <main className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto w-full max-w-2xl">
            <h1 className="mb-6 text-2xl font-bold text-white">Your Feed</h1>

            {loading ? (
              <div className="rounded-3xl border border-white/10 bg-white/10 px-6 py-16 text-center text-white shadow-2xl backdrop-blur-md">
                Loading your feed...
              </div>
            ) : feedPosts.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/15 bg-black/20 px-6 py-12 text-center text-white">
                <h3 className="text-lg font-semibold">Feed is empty</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Follow other users or create your first post to see updates!
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {feedPosts.map((post) => {
                  const authorName = `${post.authorId?.firstname || ''} ${post.authorId?.lastname || ''}`.trim() || post.authorId?.username || 'User'
                  const authorAvatar = post.authorId?.displayPictures || 'https://img.magnific.com/premium-vector/silver-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4195.jpg?semt=ais_hybrid&w=740&q=80'
                  
                  const isLiked = (post.likes || []).some(likeId => {
                    const userId = likeId._id || likeId
                    return userId.toString() === loggedInUser._id?.toString()
                  })

                  return (
                    <div
                      key={post._id}
                      className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-xl transition-all duration-300 hover:border-white/20 hover:bg-white/10"
                    >
                      <div className="flex items-center gap-3 p-5">
                        <img
                          src={authorAvatar}
                          alt={authorName}
                          className="h-10 w-10 rounded-full border border-indigo-500 object-cover"
                        />
                        <div>
                          <p className="font-semibold text-white">{authorName}</p>
                          <p className="text-xs text-indigo-300">@{post.authorId?.username}</p>
                        </div>
                        <span className="ml-auto text-xs text-slate-500">
                          {new Date(post.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>

                      {post.imageUrl && (
                        <div
                          onClick={() => setSelectedPost(post)}
                          className="aspect-video w-full overflow-hidden bg-black cursor-pointer"
                        >
                          <img
                            src={post.imageUrl}
                            alt={post.caption || 'Post content'}
                            className="h-full w-full object-cover transition duration-500 hover:scale-105"
                          />
                        </div>
                      )}

                      <div className="p-5">
                        {post.caption && (
                          <p className="mb-4 text-sm leading-relaxed text-slate-200 break-words">
                            {post.caption}
                          </p>
                        )}

                        <div className="flex items-center gap-6 border-t border-white/10 pt-4">
                          <button
                            onClick={(e) => handleLikeToggle(post._id, e)}
                            className="flex items-center gap-2 text-slate-400 transition hover:text-red-500 cursor-pointer"
                          >
                            {isLiked ? (
                              <i className="fa-solid fa-heart text-lg text-red-500 animate-pulse"></i>
                            ) : (
                              <i className="fa-regular fa-heart text-lg"></i>
                            )}
                            <span className="text-sm font-semibold">{post.likes?.length || 0}</span>
                          </button>

                          <button
                            onClick={() => setSelectedPost(post)}
                            className="flex items-center gap-2 text-slate-400 transition hover:text-indigo-400 cursor-pointer"
                          >
                            <i className="fa-regular fa-comment text-lg"></i>
                            <span className="text-sm font-semibold">
                              {post.comments?.length || post.commentsCount || 0}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}

                {hasMore && (
                  <div className="pt-4 text-center">
                    <button
                      onClick={handleLoadMore}
                      disabled={loadingMore}
                      className="rounded-xl bg-indigo-600 px-6 py-2.5 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {loadingMore ? 'Loading more...' : 'Load More'}
                    </button>
                  </div>
                )}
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

export default Home