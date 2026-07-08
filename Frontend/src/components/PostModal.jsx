import React, { useEffect, useState, useRef } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'

const PostModal = ({ post, onClose, onUpdatePost }) => {
  const loggedInUser = useSelector(store => store.user)
  const [comments, setComments] = useState([])
  const [commentsCount, setCommentsCount] = useState(post.comments?.length || 0)
  const [likes, setLikes] = useState(post.likes || [])
  const [newComment, setNewComment] = useState('')
  const [loadingComments, setLoadingComments] = useState(true)
  const [submittingComment, setSubmittingComment] = useState(false)
  const commentsEndRef = useRef(null)

  const isLiked = likes.some(likeId => {
    const userId = likeId._id || likeId
    return userId.toString() === loggedInUser._id?.toString()
  })

  useEffect(() => {
    async function fetchComments() {
      try {
        setLoadingComments(true)
        const res = await axios.get(
          import.meta.env.VITE_BACKEND_URL + `/comment/post/${post._id}`,
          { withCredentials: true }
        )
        if (res.data.success) {
          setComments(res.data.comments || [])
          setCommentsCount(res.data.comments?.length || 0)
        }
      } catch (error) {
        toast.error('Failed to load comments')
      } finally {
        setLoadingComments(false)
      }
    }
    fetchComments()
  }, [post._id])

  // Scroll to bottom when comments are loaded or a new one is added
  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [comments])

  const handleLikeToggle = async (e) => {
    e.stopPropagation()
    try {
      const res = await axios.patch(
        import.meta.env.VITE_BACKEND_URL + `/post/like/${post._id}`,
        {},
        { withCredentials: true }
      )
      if (res.data.success) {
        const newLikes = res.data.likes
        setLikes(newLikes)
        // Callback to parent component to sync likes/comments list
        if (onUpdatePost) {
          onUpdatePost(post._id, { likes: newLikes })
        }
        toast.success(res.data.msg)
      }
    } catch (error) {
      toast.error(error.response?.data?.err || 'Failed to toggle like')
    }
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return

    try {
      setSubmittingComment(true)
      const res = await axios.post(
        import.meta.env.VITE_BACKEND_URL + '/comment/create-comment',
        {
          text: newComment,
          postId: post._id
        },
        { withCredentials: true }
      )

      if (res.data.success) {
        const addedComment = res.data.data
        const updatedComments = [addedComment, ...comments]
        setComments(updatedComments)
        const newCount = commentsCount + 1
        setCommentsCount(newCount)
        setNewComment('')

        if (onUpdatePost) {
          // comments contains full object, but parent might just store comment ids or counts. Let's pass comments count and updated list.
          onUpdatePost(post._id, {
            comments: [...(post.comments || []), addedComment._id],
            commentsCount: newCount
          })
        }
        toast.success('Comment added')
      }
    } catch (error) {
      toast.error(error.response?.data?.err || 'Failed to add comment')
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    try {
      const res = await axios.delete(
        import.meta.env.VITE_BACKEND_URL + `/comment/${commentId}`,
        { withCredentials: true }
      )
      if (res.data.success) {
        const updatedComments = comments.filter(c => c._id !== commentId)
        setComments(updatedComments)
        const newCount = Math.max(0, commentsCount - 1)
        setCommentsCount(newCount)

        if (onUpdatePost) {
          onUpdatePost(post._id, {
            comments: post.comments.filter(id => id !== commentId),
            commentsCount: newCount
          })
        }
        toast.success('Comment deleted')
      }
    } catch (error) {
      toast.error(error.response?.data?.err || 'Failed to delete comment')
    }
  }

  const authorName = `${post.authorId?.firstname || ''} ${post.authorId?.lastname || ''}`.trim() || post.authorId?.username || 'User'
  const authorAvatar = post.authorId?.displayPictures || 'https://img.magnific.com/premium-vector/silver-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4195.jpg?semt=ais_hybrid&w=740&q=80'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-md">
      {/* Outer Click Area to close */}
      <div className="absolute inset-0 cursor-default" onClick={onClose} />

      {/* Modal Card */}
      <div className="relative z-10 flex h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-950 text-white shadow-2xl md:flex-row">
        
        {/* Left Side: Image */}
        <div className="flex h-1/2 w-full items-center justify-center bg-black md:h-full md:w-3/5">
          <img
            src={post.imageUrl}
            alt={post.caption || 'Post'}
            className="h-full w-full object-contain"
          />
        </div>

        {/* Right Side: Details & Interaction */}
        <div className="flex h-1/2 w-full flex-col bg-slate-900/90 p-6 md:h-full md:w-2/5">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <img
                src={authorAvatar}
                alt={authorName}
                className="h-10 w-10 rounded-full border border-indigo-500 object-cover"
              />
              <div>
                <p className="font-semibold text-white">{authorName}</p>
                <p className="text-xs text-indigo-300">@{post.authorId?.username}</p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-300 transition hover:bg-white/20 hover:text-white cursor-pointer"
            >
              <i className="fa-solid fa-xmark text-lg"></i>
            </button>
          </div>

          {/* Caption */}
          {post.caption && (
            <div className="border-b border-white/10 py-3 text-sm text-slate-200">
              <p className="break-words">
                <span className="font-semibold text-white mr-2">@{post.authorId?.username}</span>
                {post.caption}
              </p>
            </div>
          )}

          {/* Comments List (Scrollable) */}
          <div className="flex-1 overflow-y-auto py-4 pr-1 [scrollbar-width:thin] scrollbar-thin scrollbar-thumb-white/15">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Comments ({commentsCount})</h3>
            
            {loadingComments ? (
              <p className="py-4 text-center text-sm text-slate-500">Loading comments...</p>
            ) : comments.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No comments yet. Be the first to share your thoughts!</p>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => {
                  const cAuthorName = `${comment.authorId?.firstname || ''} ${comment.authorId?.lastname || ''}`.trim() || comment.authorId?.username || 'User'
                  const cAuthorAvatar = comment.authorId?.displayPictures || 'https://img.magnific.com/premium-vector/silver-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4195.jpg?semt=ais_hybrid&w=740&q=80'
                  
                  const isCommentOwner = comment.authorId?._id?.toString() === loggedInUser._id?.toString()
                  const isPostOwner = post.authorId?._id?.toString() === loggedInUser._id?.toString() || post.authorId?.toString() === loggedInUser._id?.toString()

                  return (
                    <div key={comment._id} className="group flex items-start gap-3 text-sm">
                      <img
                        src={cAuthorAvatar}
                        alt={cAuthorName}
                        className="h-8 w-8 rounded-full object-cover border border-slate-700"
                      />
                      <div className="flex-1 rounded-2xl bg-white/5 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-indigo-300">
                            {cAuthorName} <span className="text-xs font-normal text-slate-400">@{comment.authorId?.username}</span>
                          </p>
                          
                          {(isCommentOwner || isPostOwner) && (
                            <button
                              onClick={() => handleDeleteComment(comment._id)}
                              className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition cursor-pointer"
                              title="Delete comment"
                            >
                              <i className="fa-regular fa-trash-can text-xs"></i>
                            </button>
                          )}
                        </div>
                        <p className="mt-1 break-words text-slate-100">{comment.text}</p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          {new Date(comment.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  )
                })}
                <div ref={commentsEndRef} />
              </div>
            )}
          </div>

          {/* Action Box at Bottom */}
          <div className="border-t border-white/10 pt-4 bg-slate-900/90">
            {/* Likes and Comments Count */}
            <div className="flex items-center gap-6 mb-4">
              <button
                onClick={handleLikeToggle}
                className="flex items-center gap-2 text-slate-300 transition hover:text-red-500 cursor-pointer"
              >
                {isLiked ? (
                  <i className="fa-solid fa-heart text-xl text-red-500 animate-pulse"></i>
                ) : (
                  <i className="fa-regular fa-heart text-xl"></i>
                )}
                <span className="text-sm font-semibold">{likes.length}</span>
              </button>

              <div className="flex items-center gap-2 text-slate-300">
                <i className="fa-regular fa-comment text-xl"></i>
                <span className="text-sm font-semibold">{commentsCount}</span>
              </div>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                disabled={submittingComment}
                className="flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
              />
              <button
                type="submit"
                disabled={!newComment.trim() || submittingComment}
                className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {submittingComment ? 'Posting...' : 'Post'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  )
}

export default PostModal
