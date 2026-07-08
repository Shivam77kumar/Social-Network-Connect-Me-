import React from 'react'
import { useNavigate } from 'react-router-dom'

const Landing = () => {

    const nav=useNavigate()
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-700 flex items-center justify-center px-6">
      <div className="max-w-3xl text-center bg-white/10 backdrop-blur-lg p-10 rounded-3xl shadow-2xl border border-white/20">

        <p className="text-pink-200 font-medium mb-3 tracking-wider uppercase">
          Connect • Share • Inspire
        </p>

        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
          Welcome to Connect Me
        </h1>

        <p className="text-gray-200 text-lg leading-relaxed mb-8">
          Share your moments, discover amazing content, and connect with people
          from around the world. Connect Me is a social platform where you can
          express yourself, build meaningful connections, and stay updated with
          the stories and experiences that matter most to you.
        </p>

        <div className="flex justify-center gap-4">
          <button 
          onClick={()=>{
             nav("/login")
          }}
          className="px-8 py-3 bg-white text-purple-600 font-semibold rounded-xl shadow-lg hover:scale-105 transition duration-300 cursor-pointer">
            Login
          </button>

          <button 
          onClick={()=>{
             nav("/signup")
          }}
          className="px-8 py-3 bg-purple-500 text-white font-semibold rounded-xl border border-white/30 hover:bg-purple-400 hover:scale-105 transition duration-300 cursor-pointer">
            Signup
          </button>
        </div>

      </div>
    </div>
  )
}

export default Landing