import { createContext,useState } from "react";
import { logout } from "./services/auth.api";


export const  AuthContext=createContext();



export const AuthProvider=({children})=>{
 const [user,setUser]=useState(null)
 const [loading,setLoading]=useState(true)

 const handleLogout=async()=>{
    await logout()
    setUser(null)
 }


 
 return (
    <AuthContext.Provider value={{user,setUser,loading,setLoading,handleLogout}}>

        {children}
    </AuthContext.Provider>
 )
    

}