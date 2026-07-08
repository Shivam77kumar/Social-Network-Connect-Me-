import axios from "axios";
import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const Sidebar = () => {
  const [sideShow, setSideShow] = useState(false);
  const nav=useNavigate()

  const linkClass = ({ isActive }) =>
    "flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer transition " +
    (isActive ? "bg-white/15 text-white" : "hover:bg-white/10 text-gray-300");

  return (
    <aside
      onMouseEnter={() => setSideShow(true)}
      onMouseLeave={() => setSideShow(false)}
      className={
        "h-full bg-slate-950 text-white border-r border-white/10 flex flex-col justify-between py-6 transition-all duration-300 overflow-hidden " +
        (sideShow ? "w-[15vw]" : "w-[5vw]")
      }
    >
      <div className="flex flex-col gap-3 px-3">
        <NavLink to="/home" className={linkClass}>
          <i className="fa-regular fa-house text-lg min-w-5"></i>
          <span
            className={
              "whitespace-nowrap transition-all duration-300 " +
              (sideShow ? "opacity-100" : "opacity-0")
            }
          >
            Home
          </span>
        </NavLink>

        <NavLink to="/profile" className={linkClass}>
          <i className="fa-regular fa-circle-user text-lg min-w-5"></i>
          <span
            className={
              "whitespace-nowrap transition-all duration-300 " +
              (sideShow ? "opacity-100" : "opacity-0")
            }
          >
            Profile
          </span>
        </NavLink>

        <NavLink to="/chats" className={linkClass}>
          <i className="fa-regular fa-message text-lg min-w-5"></i>
          <span
            className={
              "whitespace-nowrap transition-all duration-300 " +
              (sideShow ? "opacity-100" : "opacity-0")
            }
          >
            Chats
          </span>
        </NavLink>

         <NavLink to="/post/new" className={linkClass}>
          <i className="fa-solid fa-plus text-lg min-w-5"></i>
          <span
            className={
              "whitespace-nowrap transition-all duration-300 " +
              (sideShow ? "opacity-100" : "opacity-0")
            }
          >
            Post
          </span>
        </NavLink>


      </div>

      <button onClick={()=>{
          axios.post(import.meta.env.VITE_BACKEND_URL+"/auth/logout",{},{withCredentials:true})
          .then(()=>{
               nav("/")
          })
      }}
      className="mx-3 flex items-center gap-4 px-4 py-3 rounded-xl bg-red-500 hover:bg-red-600 transition cursor-pointer">
        <i className="fa-solid fa-right-from-bracket text-lg min-w-5"></i>
        <span
          className={
            "whitespace-nowrap transition-all duration-300 " +
            (sideShow ? "opacity-100" : "opacity-0")
          }
        >
          Logout
        </span>
      </button>
    </aside>
  );
};

export default Sidebar;