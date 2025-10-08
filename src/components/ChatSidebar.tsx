import { User } from '@/context/AppContext';
import { CornerDownLeft, CornerDownRight, CornerLeftUp, CornerUpLeft, LogOut, MessageCircle, Plus, Search, UserCircle, X } from 'lucide-react';
import Link from 'next/link';
import React, { useState } from 'react'

interface chatSidebarProps {

    sideBarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
    showAllUsers: boolean;
    setShowAllusers: (show: boolean | ((prev: boolean) => boolean)) => void;
    users: User[] | null;
    chats: any[] | null;
    loggedInUser: User | null;
    selectedUser: string | null;
    setSelectedUser: (userId: string | null) => void;
    handleLogout: () => void;
    createChat:(user:User)=>void;
    onlineUsers:string[];

}

export const ChatSidebar = ({ sideBarOpen,
    selectedUser,
    setSidebarOpen
    , showAllUsers
    , setShowAllusers
    , users
    , chats
    , loggedInUser
    , handleLogout
    , setSelectedUser,
    createChat ,
    onlineUsers}: chatSidebarProps) => {

    const [searchQuery, setSearchQuery] = useState("")
    

    return (
        <aside className={`fixed z-20 sm:static top-0 left-0 h-screen w-80 bg-gray-900 border-r border-gray-700 transform
        ${sideBarOpen ? "translate-x-0" : "-translate-x-full"} sm:translate-x-0 transition-transform duration-300 flex flex-col`}>
            {/* header */}
            <div className='p-6 border-b border-gray-700'>
                <div className='sm:hidden flex justify-end mb-0'>
                    <button onClick={() => setSidebarOpen(false)} className='p-2 hover:bg-gray-700 rounded-lg transition-colors'><X className='w-5 h-5 text-gray-300' /></button>
                </div>
                <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                        <div className='p-2 bg-blue-600 justify-between'>
                            <MessageCircle className='w-5 h-5 text-white' />
                        </div>
                        <h2 className='text-xl font-bold text-white'>{showAllUsers ? "New Chat" : "Messages"}</h2>
                    </div>
                    <button className={`p-2.5 transition-colors 
                ${showAllUsers ?
                            "bg-red-600 hover:bg-red-700 text-white"
                            : "bg-green-600 hover:bg-green-700 text-white"}`}
                        onClick={() => setShowAllusers((prev) => !prev)}>
                        {
                            showAllUsers ? (
                                <X className='w-5 h-5' />
                            ) :
                                (
                                    <Plus className='w-5 h-5' />
                                )
                        }
                    </button>
                </div>

            </div>
            {/* content */}
            <div className='flex-1 overflow-hidden px-4 py-2'>
                {
                    showAllUsers ? <div className='space-y-4 h-full '>
                        <div className='relative'>
                            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400' />
                            <input type='text' className='w-full pl-10 pr-4 py-3 placeholder-gray-400 bg-gray-700 border border-gray-700' placeholder='search users..' value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                        </div>
                        {/* user list */}
                        <div className='space-y-2 overflow-auto h-full pb-4'>
                            {
                                users?.filter((u) => u._id !== loggedInUser?._id &&
                                    u.name.toLowerCase().includes(searchQuery.toLocaleLowerCase())).map((u) => (

                                        <button onClick={()=>createChat(u)} className='w-full text-left p-4 border border-gray-700 hover:border-gray-600 hover:bg-gray-700 transition rounded-lg ' key={u._id}>
                                            <div className='flex items-center gap-3'>
                                                <div className='relative'>
                                                    <UserCircle className='w-6 h-6 text-gray-600' />
                                                    {/* online symbol */}
                                                    {
                                                        onlineUsers.includes(u._id) && (
                                                            <span  className='absolute -top-0.5 -right-0.5 bg-green-400 border-2 border-gray-600 rounded-full w-3.5 h-3.5'/>
                                                        )
                                                    }
                                                </div>
                                                
                                                <div className='flex-1 min-w-0'>
                                                    <span className='font-medium text-white'>{u.name}</span>
                                                    <div className='text-xs text-gray-400 mt-0.5 '>
                                                        {/* to show online ofline text */}
                                                        {
                                                            onlineUsers.includes(u._id) ? "Online" : "Offline"
                                                        }
                                                    </div>
                                                </div>

                                            </div>

                                        </button>
                                    ))
                            }
                        </div>
                    </div>
                        : chats && chats.length > 0 ? (
                            <div className='space-y-2 overflow-y-auto h-full pb-4'>
                                {
                                    chats.map((chat) => {

                                        const latestMessage =chat.chat.latestMessage;
                                        const isSelected = selectedUser === chat.chat._id;
                                        const isSendByMe = latestMessage?.sender === loggedInUser?._id;
                                        //  console.log(" this is in chat side bar component issendbyme and seleteduser",isSendByMe ,selectedUser);
                                        
                                        const unseenCount = chat.chat.unseenCount || 0;

                                        return <button key={chat.chat._id}
                                            onClick={() => {
                                                setSelectedUser(chat.chat._id);
                                                setSidebarOpen(false)
                                            }}
                                            className={`w-full text-left p-4 transition-colors rounded-lg 
                                        ${isSelected ?
                                                    "bg-blue-600 hover:border-blue-500"
                                                    : "border border-gray-700 hover:border-gray-600"}`}
                                        >
                                            <div className='flex items-center gap-3'>
                                                <div className='relative'>
                                                    <div className='w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center'>
                                                        <UserCircle className='w-7 h-7 text-gray-300' />
                                                        
                                                    </div>
                                                    {/* online user */}
                                                    {
                                                        onlineUsers.includes(chat.user._id) && (
                                                            <span  className='absolute -top-0.5 -right-0.5 bg-green-400 border-2 border-gray-900 rounded-full w-3.5 h-3.5'/>
                                                        )
                                                    }

                                                </div>
                                                <div className='flex-1 min-w-0 '>
                                                    <div className='flex items-center justify-between mb-1'>
                                                        <span className={`font-semibold truncate ${isSelected ? "text-white" : "text-gray-300"}`}>{chat.user.name}</span>
                                                        {
                                                            unseenCount > 0 && (
                                                                <div className='bg-red-600 text-white text-sm rounded-full font-black min-w-[22px] h-5.5 flex items-center justify-center'>
                                                                    {unseenCount > 99 ? "99+" : unseenCount}
                                                                </div>
                                                            )
                                                        }
                                                    </div>
                                                
                                                    {latestMessage && (
                                                        <span className="flex items-center gap-2">
                                                            {isSendByMe ? (
                                                                 <CornerUpLeft size={14} className="text-blue-400 shrink-0" />
                                                                
                                                            ) : (
                                                                 <CornerDownRight size={14} className="text-green-400 shrink-0" />
                                                            )}
                                                            <span className="truncate text-sm text-gray-300 flex-1 ">{latestMessage.text}</span>
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </button>
                                    })
                                }
                            </div>

                        ) : (
                            <div className='flex flex-col items-center justify-center h-full text-center'>
                                <div className='p-4 bg-gray-800 rounded-full mb-4'>
                                    <MessageCircle className='w-8 h-8 text-gray-400'/>
                                </div>
                                <p className='font-medium text-gray-400'>No Converstaion Yet</p>
                                <p className='text-gray-500 mt-1 text-sm'>Start a new chat to begin messaging</p>
                            </div>
                        )
                }
            </div>
            {/* footer */}
            <div className='p-4 border-t border-gray-700 space-y-3'>
                <Link href={'/profile'} className='flex items-center  hover:bg-gray-800 rounded-lg px-4 py-3 gap-3 '>
                  <div className='p-1.5 bg-gray-700 rounded-lg'><UserCircle className='w-5 h-5 text-gray-400 '/>
                  </div>
                  <span className='font-medium text-gray-300'> Profile</span>
                </Link>
                <button className='w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-600 hover:text-white rounded-lg' onClick={handleLogout}>
                     <div className='p-1.5 bg-red-600 rounded-lg'><LogOut className='w-5 h-5 text-gray-300 '/>
                  </div>
                  <span className='font-medium '> Logout</span>
                </button>
            </div>
        </aside>
    )
}
