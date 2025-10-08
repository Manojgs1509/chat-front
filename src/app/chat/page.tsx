"use client"
import { ChatSidebar } from '@/components/ChatSidebar';
import Loading from '@/components/Loading';
import { CHAT_SERVICE_URL, useAppData, User } from '@/context/AppContext'
import { useRouter } from 'next/navigation';
import React, {  useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import axios from 'axios';
import ChatHeader from '@/components/ChatHeader';
import ChatMessages from '@/components/ChatMessages';
import MessageInput from '@/components/MessageInput';
import { headers } from 'next/headers';
import { SocketData } from '@/context/SocketConnection';
import { text } from 'stream/consumers';

export interface Message{
   
  _id:string;
  chatId:string;
  sender:string;
  text?:string;
  image?:{
    url:string;
    publicId:string
  }
  messageType:"text" | "image";
  seen:boolean;
  seenAt?:string;
  createAt:string

}





const ChatPage = () => {

  const {isAuth,loading,user:loggedInUser,users,fetchChats,setChats,chats,logoutUser}=useAppData();
  const {onlineUsers,socket}=SocketData();
  console.log("onlineusers",onlineUsers);  
  const[selectedUser,setSelectedUser]=useState<string | null >(null);
  const [message,setMessage]=useState("");
  const [messages,setMessages]=useState<Message[] | null>(null);
  const[sideBarOpen,setSideBarOpen]=useState(false)
  const[user,SetUser]=useState<User | null>(null)
  const [isTyping,setIsTyping]=useState(false);
  const [isTypingTimeOut,setIsTypingTimeOut]=useState<NodeJS.Timeout | null >();
  const[showAllUser,setShowAlluser]=useState(false)

  const router=useRouter();

  // console.log(isAuth);
  //  console.log(user);
  

  const handleLogout=()=>logoutUser()

   useEffect(()=>{  
    if(!isAuth && !loading)
       router.push("/login")
  },[isAuth,loading,router])

  async function fetchChat() {
    try {

      const token=Cookies.get("token");
      const {data}=await axios.get(`${CHAT_SERVICE_URL}/v1/api/message/${selectedUser}`,{
        headers:{
          Authorization:`Bearer ${token}`
        }
      })

      setMessages(data.message);
      // console.log("in chat page the data of fetch chats",data.message);
      
      SetUser(data.user)
      await fetchChats();
      
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch chats..")
      
    }
  }

  const moveChatToTop=(chatId:string,newMessage:any,updatedUnseenCount=true)=>{
     
    setChats((prev)=>{
       
      if(!prev) return null;

      const updatedChats=[...prev];
      const chatIndex=updatedChats.findIndex(
        chat=> chat.chat._id === chatId
      )

      if(chatIndex !== -1){
        const [moveChat]=updatedChats.splice(chatIndex,1);
        const updatedChat={
          ...moveChat,
          chat:{
            ...moveChat.chat,
            latestMessage:{
              text:newMessage.text,
              sender:newMessage.sender
            },
            updatedAt:new Date().toString(),
            unseenCount:updatedUnseenCount && newMessage.sender !== loggedInUser?._id ? (moveChat.chat.unseenCount || 0) +1 : moveChat.chat.unseenCount || 0
          }
        }
        updatedChats.unshift(updatedChat);
      }
       return updatedChats;
      
    })
  }

  const resetUnseenCount=(chatId:string)=>{
     
    setChats((prev)=>{
       if(!prev) return null;

       return prev.map((chat)=>{
            
            if(chat.chat._id === chatId){
                return {
                  ...chat,
                  chat:{
                    ...chat.chat,
                     unseenCount:0
                  }
                }
            }
            return chat;
       })
    })
  }

  async function createChat(u:User) {
     
     try {

      const token=Cookies.get("token");
      const {data}=await axios.post(`${CHAT_SERVICE_URL}/v1/api/chat/create`,{
        userId:loggedInUser?._id,
        otherUserId:u._id
      },{
        headers:{
          Authorization:`Bearer ${token}`
        }
      })

      // console.log("create chat data in chat page",data , "aslo selcteduser ->" ,selectedUser);
      
      setSelectedUser(data.chatId)
      setShowAlluser(false)
      await fetchChats();
      
     } catch (error) {
         toast.error("Failed to create chat")
     }
  }

  const handleMessageSend=async(e:any , image?:File |null)=>{

      e.preventDefault();

      if(!message.trim() && !image) return
      if(!selectedUser) return

      // socket setup
      if(isTypingTimeOut){
         clearTimeout(isTypingTimeOut)
         setIsTypingTimeOut(null)
      }

      socket?.emit("stopTyping",{
        chatId:selectedUser,
        userId:loggedInUser?._id
      })

      const token=Cookies.get("token");

      try {

          const fromData= new FormData();
          fromData.append("chatId",selectedUser);
          if(message.trim()){
            fromData.append("text",message)
          }
          if(image){
            fromData.append("image",image);
          }

           const {data}=await axios.post(`${CHAT_SERVICE_URL}/v1/api/message`
            ,fromData,{
              headers:{
                Authorization:`Bearer ${token}`,
                "Content-Type":"multipart/form-data"
              }
            }
           )

           setMessages((prev)=>{
             
               const currentMessage= prev || [];
               const messageExsist=currentMessage?.some((msg)=> msg._id === data.message._id);
               if(!messageExsist){
                   return [...  currentMessage,data.message]
           }
           return currentMessage;
               
           })

           setMessage("");
           const displayText=image ? "📷 image" : message;
           moveChatToTop(selectedUser!,{
            text:displayText,
            sender:data.sender
           },
          false )
        
      } catch (error:any) {
        toast.error(error.response.data.message);
      }
  }

  const handleTyping=(value:string)=>{

       setMessage(value)
       if(!selectedUser || !socket) return
      //  socket set up
      if(value.trim()){
          socket.emit("typing",{
            chatId:selectedUser,
            userId:loggedInUser?._id
          })
      }
      if(isTypingTimeOut){
        clearTimeout(isTypingTimeOut);
      }

      const timeOut=setTimeout(() => {
        socket.emit("stopTyping",{
          chatId:selectedUser,
          userId:loggedInUser?._id
        })
        
      }, 2000);

      setIsTypingTimeOut(timeOut)
  }

  useEffect(()=>{

      
    socket?.on("newMessage",(message)=>{
       console.log("received new message",message);
       if(selectedUser === message.chatId){
        setMessages((prev)=>{
            
          const currentMessages=prev || [];
          const exsistMessage=currentMessages.some((msg)=> msg._id === message._id)
          if(!exsistMessage) return [...currentMessages,message]
          return currentMessages
        })
      moveChatToTop(message.chatId,message,false)
       }
       
    });

    socket?.on("messageSeen",(data)=>{
        console.log("messages seen by ",data);
        if(selectedUser === data.chatId){
          setMessages((prev)=>{
             
            if(!prev) return null;
            return prev.map((msg)=>{
               
              if(msg.sender === loggedInUser?._id && data.messageIds && data.messageIds.includes(msg._id)){
                  return{
                    ...msg,
                    seen:true,
                    seenAt:new Date().toString()
                  }
              }else if(msg.sender === loggedInUser?._id && !data.messageIds){
                 return{
                    ...msg,
                    seen:true,
                    seenAt:new Date().toString()
                  }
              }
              return msg
            })
          })
        }
        
    })

    socket?.on("userTyping",(data)=>{
       console.log(`receved user typing`,data);
       if(data.chatId === selectedUser && data.userId !== loggedInUser?._id){
        setIsTyping(true)
       }
       
    })
      socket?.on("userStoppedTyping",(data)=>{
       console.log(`recieved user stopped typing`,data);
       if(data.chatId === selectedUser && data.userId !== loggedInUser?._id){
        setIsTyping(false)
       }
       
    })

    return ()=>{
      socket?.off("newMessage")
      socket?.off("messageSeen")
       socket?.off("userTyping")
       socket?.off("userStoppedTyping")

    }
  },[socket,setChats,loggedInUser?._id,selectedUser])

 useEffect(()=>{
   if(selectedUser){
      fetchChat()
      setIsTyping(false)

      resetUnseenCount(selectedUser)

      socket?.emit("joinChat",selectedUser)

      return ()=>{
         socket?.emit("leaveChat",selectedUser)
         setMessages(null)
      }
   }
 },[selectedUser,socket])

 useEffect(()=>{
  return()=>{
     if(isTypingTimeOut){
      clearTimeout(isTypingTimeOut)
     }
  }
 },[isTypingTimeOut])
  // console.log("selecteduser->",selectedUser);
  // console.log("user-> ",user);

  
  
  

    if(loading) return <Loading/>
  return (
    <div className='min-h-screen bg-gray-900 flex text-white relative overflow-hidden'>
        <ChatSidebar sideBarOpen={sideBarOpen}
         setSidebarOpen={setSideBarOpen}
         showAllUsers={showAllUser}
         setShowAllusers={setShowAlluser}
         users={users}
         loggedInUser={loggedInUser}
         chats={chats}
         selectedUser={selectedUser}
         setSelectedUser={setSelectedUser}
         handleLogout={handleLogout}
         createChat={createChat}
         onlineUsers={onlineUsers}
        />
        <div className='flex-1 flex flex-col justify-between p-4 backdrop-blur-xl bg-white/5 border-white/10'>
            <ChatHeader user={user} setSideBarOpen={setSideBarOpen} isTyping={isTyping} onlineUsers={onlineUsers} />
            <ChatMessages selectedUser={selectedUser} loggedInUser={loggedInUser} messages={messages}/>
            <MessageInput selectedUser={selectedUser} message={message} setMessage={handleTyping} handleMessageSend={handleMessageSend}/>
        </div>
    </div>
  )
}

export default ChatPage