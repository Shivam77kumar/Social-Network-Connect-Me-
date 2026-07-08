import React, { useEffect, useState, useRef } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { useSelector } from 'react-redux'

const Chats = () => {
  const loggedInUser = useSelector(store => store.user)
  const followingList = loggedInUser.following || []
  
  const [selectedUser, setSelectedUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessageText, setNewMessageText] = useState('')
  const [searchText, setSearchText] = useState('')
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [sendingMessage, setSendingMessage] = useState(false)

  const messagesEndRef = useRef(null)

  // Poll for new messages every 3 seconds if a user is selected
  useEffect(() => {
    if (!selectedUser) {
      setMessages([])
      return
    }

    // Initial fetch
    fetchMessageHistory(selectedUser._id, true)

    const interval = setInterval(() => {
      fetchMessageHistory(selectedUser._id, false)
    }, 3000)

    return () => clearInterval(interval)
  }, [selectedUser])

  // Scroll to bottom on history load/update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const fetchMessageHistory = async (otherUserId, isInitial = false) => {
    try {
      if (isInitial) setLoadingHistory(true)
      const res = await axios.get(
        import.meta.env.VITE_BACKEND_URL + `/message/history/${otherUserId}`,
        { withCredentials: true }
      )
      if (res.data.success) {
        // Simple optimization to avoid redraw if contents are identical
        if (JSON.stringify(res.data.messages) !== JSON.stringify(messages)) {
          setMessages(res.data.messages || [])
        }
      }
    } catch (error) {
      if (isInitial) toast.error('Failed to load message history')
    } finally {
      if (isInitial) setLoadingHistory(false)
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessageText.trim() || !selectedUser) return

    try {
      setSendingMessage(true)
      const res = await axios.post(
        import.meta.env.VITE_BACKEND_URL + `/message/send/${selectedUser._id}`,
        { text: newMessageText },
        { withCredentials: true }
      )

      if (res.data.success) {
        setMessages(prev => [...prev, res.data.message])
        setNewMessageText('')
      }
    } catch (error) {
      toast.error(error.response?.data?.err || 'Failed to send message')
    } finally {
      setSendingMessage(false)
    }
  }

  // Filter following users by search term
  const filteredUsers = followingList.filter(user => {
    const term = searchText.toLowerCase()
    const name = `${user.firstname || ''} ${user.lastname || ''}`.toLowerCase()
    const username = (user.username || '').toLowerCase()
    return name.includes(term) || username.includes(term)
  })

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-black text-slate-300">
      <Navbar />

      <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex flex-1 overflow-hidden p-6">
          <div className="mx-auto flex h-full w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-md">
            
            {/* Left Column: Followed Users Sidebar */}
            <div className="flex h-full w-full flex-col border-r border-white/10 bg-slate-950/40 md:w-80 lg:w-96">
              {/* Search Bar */}
              <div className="p-4 border-b border-white/10">
                <h2 className="mb-3 text-lg font-bold text-white">Chats</h2>
                <div className="relative">
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search chats..."
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 pl-10 text-sm text-white placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  />
                  <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3.5 text-xs text-slate-400"></i>
                </div>
              </div>

              {/* Users List */}
              <div className="flex-1 overflow-y-auto p-2 [scrollbar-width:thin] scrollbar-thin scrollbar-thumb-white/10">
                {filteredUsers.length === 0 ? (
                  <p className="mt-8 text-center text-sm text-slate-500">
                    {searchText ? 'No users found matching search' : "No contacts found. Follow users to start chatting!"}
                  </p>
                ) : (
                  <div className="space-y-1">
                    {filteredUsers.map((user) => {
                      const userFullName = `${user.firstname || ''} ${user.lastname || ''}`.trim() || user.username
                      const userAvatar = user.displayPictures || 'https://img.magnific.com/premium-vector/silver-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4195.jpg?semt=ais_hybrid&w=740&q=80'
                      const isSelected = selectedUser && selectedUser._id === user._id

                      return (
                        <div
                          key={user._id}
                          onClick={() => setSelectedUser(user)}
                          className={`flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 transition duration-200 ${
                            isSelected
                              ? 'bg-indigo-600/30 text-white border border-indigo-500/20'
                              : 'hover:bg-white/5 text-slate-300'
                          }`}
                        >
                          <img
                            src={userAvatar}
                            alt={userFullName}
                            className="h-11 w-11 rounded-full border border-slate-700 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{userFullName}</p>
                            <p className="truncate text-xs text-indigo-300">@{user.username}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Chat History & Input */}
            <div className="hidden flex-1 flex-col bg-slate-900/60 md:flex">
              {selectedUser ? (
                <div className="flex h-full flex-col overflow-hidden">
                  
                  {/* Chat Header */}
                  <div className="flex items-center gap-3 border-b border-white/10 p-4 bg-slate-950/20">
                    <img
                      src={selectedUser.displayPictures || 'https://img.magnific.com/premium-vector/silver-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4195.jpg?semt=ais_hybrid&w=740&q=80'}
                      alt={selectedUser.username}
                      className="h-10 w-10 rounded-full border border-indigo-500 object-cover"
                    />
                    <div>
                      <p className="font-semibold text-white">
                        {`${selectedUser.firstname || ''} ${selectedUser.lastname || ''}`.trim() || selectedUser.username}
                      </p>
                      <p className="text-xs text-indigo-300">@{selectedUser.username}</p>
                    </div>
                  </div>

                  {/* Message Stream */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 [scrollbar-width:thin] scrollbar-thin scrollbar-thumb-white/10">
                    {loadingHistory ? (
                      <p className="py-8 text-center text-sm text-slate-500">Loading conversation...</p>
                    ) : messages.length === 0 ? (
                      <div className="flex h-full flex-col items-center justify-center p-8 text-center text-slate-500">
                        <i className="fa-regular fa-comments text-4xl mb-3 text-indigo-400/50"></i>
                        <p className="text-sm">This is the start of your message history with @{selectedUser.username}.</p>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isMe = msg.senderId.toString() === loggedInUser._id?.toString()
                        
                        return (
                          <div
                            key={msg._id}
                            className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className="max-w-[70%]">
                              <div
                                className={`rounded-2xl px-4 py-2.5 text-sm break-words ${
                                  isMe
                                    ? 'bg-indigo-600 text-white rounded-tr-none'
                                    : 'bg-white/10 text-slate-100 rounded-tl-none'
                                }`}
                              >
                                {msg.text}
                              </div>
                              <p className={`mt-1 text-[10px] text-slate-500 ${isMe ? 'text-right' : 'text-left'}`}>
                                {new Date(msg.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>
                        )
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input Box */}
                  <form onSubmit={handleSendMessage} className="border-t border-white/10 p-4 bg-slate-950/20 flex gap-2">
                    <input
                      type="text"
                      value={newMessageText}
                      onChange={(e) => setNewMessageText(e.target.value)}
                      placeholder="Type a message..."
                      disabled={sendingMessage}
                      className="flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    />
                    <button
                      type="submit"
                      disabled={!newMessageText.trim() || sendingMessage}
                      className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <i className="fa-solid fa-paper-plane"></i>
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-8 text-center text-slate-500">
                  <div className="rounded-full bg-indigo-500/10 p-5 mb-4 text-indigo-400 border border-indigo-500/20">
                    <i className="fa-regular fa-message text-4xl"></i>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">Your Messages</h3>
                  <p className="text-sm max-w-sm">Select a contact from the sidebar list to start exchanging messages.</p>
                </div>
              )}
            </div>

          </div>
        </main>
      </div>
    </div>
  )
}

export default Chats
