"use client"

import axios from "axios";
import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import toast, {Toaster} from "react-hot-toast";


export const USER_SERVICE_URL=`http://localhost:5000`;
export const CHAT_SERVICE_URL=`http://localhost:5002`;

export interface User{
    _id:string;
    name:string;
    email:string
}

export interface Chat{
    _id:string;
    users:string[];
    latestMessage:{
        text:string;
        sender:string;
    }
    createdAt:string;
    expiredAt:string;
    unseenCount?:number 
}

export interface Chats{
     _id:string;
     chat:Chat;
     user:User
}

 interface AppContextType{
     user:User | null;
     isAuth:boolean;
     loading:boolean
     setUser:React.Dispatch<React.SetStateAction<User | null>>;
     setIsAuth:React.Dispatch<React.SetStateAction<boolean>>;
     logoutUser:()=>Promise<void>;
     fetchUsers:()=>Promise<void>;
     fetchChats:()=>Promise<void>;
     chats:Chats[] | null;
     users:User[]|null;
     setChats:React.Dispatch<React.SetStateAction<Chats[] | null>>;

 }

export const AppContext=createContext<AppContextType | undefined>(undefined);

interface AppProviderProps{
    children : ReactNode
}

export const AppProvider : React.FC<AppProviderProps>=({children})=>{
     
     const[user,setUser]=useState<User | null>(null);
    const[isAuth,setIsAuth]=useState(false);
    const[loading,setLoading]=useState(true);

    

    async function fetchUser() {
        try {
            const token=Cookies.get("token");
            const {data}=await axios.get(`${USER_SERVICE_URL}/v1/api/me`,{
               headers:{
                Authorization:`Bearer ${token}`
               }
            })
            setUser(data);
            console.log("user->",data);
            setLoading(false)
            setIsAuth(true)
            
        } catch (error) {
            console.log(error);    
            setLoading(false)
        }
    }

    async function logoutUser() {
        Cookies.remove("token")
        setUser(null)
        setIsAuth(false)
        toast.success("User logout successfully");
    }

    const [chats,setChats]=useState<Chats[] |null>(null);

    async function fetchChats() {
        
        const token=Cookies.get("token");
        console.log("token",token);
        
        try {

            const {data}=await axios.get(`${CHAT_SERVICE_URL}/v1/api/chat/all`,{
                headers:{
                    Authorization: `Bearer ${token}`
                }
            })

            setChats(data.chats);
            console.log("fetch chats->" ,data);
            
            
        } catch (error) {
            console.log(error);
            
        }
    }

    const [users,setUsers]=useState<User[] |null>(null)

    async function fetchUsers() {
         const token=Cookies.get("token");
        try {

            const {data}=await axios.get(`${USER_SERVICE_URL}/v1/api/user/all`,{
                headers:{
                    Authorization: `Bearer ${token}`
                }
            })
            setUsers(data)
            
        } catch (error) {
            console.log(error);
            
        }
    }
    useEffect(()=>{
        fetchUser();
        fetchChats();
        fetchUsers();
    },[])

    return (
       <AppContext.Provider value={{
         user,
        users,
        chats,
        isAuth,
        loading,
        setUser,
        setIsAuth,
        setChats,
        logoutUser,
        fetchUsers,
        fetchChats,
       }}>
        {children}
        <Toaster/>
        </AppContext.Provider>
    )
}

export const useAppData=(): AppContextType=>{
   
    const context=useContext(AppContext);
    if(!context){
        throw new Error("useappdata must be within AppProvider")
    }
    return context;
}


     
 