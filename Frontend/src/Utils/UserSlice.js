import { createSlice } from "@reduxjs/toolkit"

const userSlice=createSlice({
    name:"user",
    initialState:{},
    reducers:{
        addUserData:(state,action)=>{
            
            return action.payload
        }
    }
})

export default userSlice.reducer
export const{ addUserData } = userSlice.actions