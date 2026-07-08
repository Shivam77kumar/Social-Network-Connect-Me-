import React from 'react'
import {Routes,Route} from "react-router-dom"
import Landing from './pages/Landing'
import Signup from './pages/Signup'
import {Toaster} from "react-hot-toast"
import Login from './pages/Login'
import Home from './pages/Home'
import ProtectedRoute from './pages/ProtectedRoute'
import CompleteProfile from './pages/CompleteProfile'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import NewPost from './pages/NewPost'
import ViewProfile from './pages/ViewProfile'
import Chats from './pages/Chats'

const App = () => {
  return (
    <div>

      <Toaster/>

       <Routes>
           <Route path='/' element={<Landing/>}/>
           <Route path='/signup' element={<Signup/>}/>
           <Route path="/login" element={<Login/>} />
           
           <Route element={<ProtectedRoute/>}>
           <Route path='/home' element={<Home/>} />
           <Route path='/complete-profile' element={<CompleteProfile/>} />
           <Route path='/profile' element={<Profile/>} />
           <Route path='/profile/:username' element={<ViewProfile/>} />
           <Route path="/edit-profile" element={<EditProfile />} />
           <Route path="/post/new" element={<NewPost />} />
           <Route path='/chats' element={<Chats/>} />

           </Route>

       </Routes>

    </div>
  )
}

export default App
