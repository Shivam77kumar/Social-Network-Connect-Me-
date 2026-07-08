import React, { useState } from 'react'
import axios from "axios"
const backendUrl=import.meta.env.VITE_BACKEND_URL
import validator from "validator"
import toast from "react-hot-toast"
import { useNavigate } from 'react-router-dom'

const Signup = () => {

  const [isOtpVisible, setIsOtpVisible] = useState(false);
  const [isFormDisabled, setIsFormDisabled] = useState(true);
  const [isEmailLocked, setIsEmailLocked] = useState(false);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const nav = useNavigate();

  const sendOtp = async () => {
    try {
      if (!validator.isEmail(email)) {
        toast.error("Please enter a valid email");
        return;
      }

      const res = await axios.post(`${backendUrl}/auth/send-otp`, {
        email,
      });

      if (res.status === 201) {
        setIsOtpVisible(true);
        setIsEmailLocked(true);
        toast.success(`OTP sent to ${email}`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send OTP");
    }
  };

  const verifyOtp = async () => {
    try {
      if (!validator.isNumeric(otp) || otp.length !== 6) {
        toast.error("Please enter a valid 6-digit OTP");
        return;
      }

      const res = await axios.post(`${backendUrl}/auth/verify-otp`, {
        email,
        otp,
      });

      if (res.status === 201) {
        setIsFormDisabled(false);
        setIsOtpVisible(false);
        toast.success("Email verified");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Incorrect OTP");
    }
  };

  const signup = async () => {
    try {
      if (!email) {
        toast.error("Please enter a valid email");
        return;
      }

      if (username.length < 2 || username.length > 12) {
        toast.error("Username must be between 2 and 12 characters");
        return;
      }

      if (!validator.isStrongPassword(password)) {
        toast.error("Please enter a strong password");
        return;
      }

      const res = await axios.post(`${backendUrl}/auth/signup`, {
        email,
        username,
        password,
      });

      if (res.status === 201) {
        toast.success("Account created successfully");
        nav("/login");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-700 flex items-center justify-center px-4">
      
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl shadow-2xl p-8">

        <h1 className="text-4xl font-bold text-white text-center mb-2">
          Create Account
        </h1>

        <p className="text-center text-gray-200 mb-8">
          Join Connect Me and start sharing your moments.
        </p>

      
        <div className="mb-5">
          <label className="block text-white mb-2 font-medium">
            Email
          </label>

          <div className="flex gap-2">
            <input
             disabled={isEmailLocked}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-white"
            />

            <button
              disabled={isEmailLocked}
                onClick={sendOtp}
            
             className="px-4 py-3 bg-pink-500 text-white rounded-xl font-medium hover:bg-pink-600 transition">
                {isEmailLocked ? "OTP Sent" : "Send OTP"}
            </button>
          </div>
        </div>

       
        <div className="mb-5">
          {/* <label className="block text-white mb-2 font-medium">
            OTP
          </label> */}

         {isOtpVisible && <div className="flex gap-2">
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              type="number"
              placeholder="Enter OTP"
              className="flex-1 px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-white"
            />

            <button
             onClick={verifyOtp}
             className="px-4 py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition">
              Verify
            </button>
          </div>}
        </div>

       
        <div className="mb-5">
          <label className="block text-white mb-2 font-medium">
            Username
          </label>

          <input
             disabled={isFormDisabled}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            type="text"
            placeholder="Choose a username"
            className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-white"
          />
        </div>

        
        <div className="mb-6">
          <label className="block text-white mb-2 font-medium">
            Password
          </label>

          <input
             disabled={isFormDisabled}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Create a password"
            className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-white"
          />
        </div>

  
        <button 
         disabled={isFormDisabled}
         onClick={signup}
        className="w-full py-3 bg-white text-purple-700 font-bold rounded-xl hover:scale-[1.02] transition duration-300">
          Sign Up
        </button>

         <p className="text-center text-gray-400 text-sm">
          Already have an account?{" "}
          <span
            onClick={() => nav("/login")}
            className="text-indigo-400 hover:text-indigo-300 cursor-pointer font-medium"
          >
            Log In
          </span>
        </p>


      </div>

    </div>
  )
}

export default Signup