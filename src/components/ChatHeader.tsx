import { User } from '@/context/AppContext'
import { Menu, UserCircle } from 'lucide-react'
import React from 'react'

interface ChatheaderProps{

    user:User | null;
    setSideBarOpen:(open:boolean)=>void;
    isTyping:boolean;
    onlineUsers:string[];
}


const ChatHeader = ({user,setSideBarOpen,isTyping,onlineUsers}:ChatheaderProps) => {

  const isOnlineUsers=user && onlineUsers.includes(user._id);
  // console.log("user.name:", user?.name);  
  return (
    <>
       {/* mobilr menu toggle */}
       <div className='sm:hidden fixed top-4 right-4 z-30'>
          <button className='p-3 bg-gray-800 hover:bg-gray-700 transition-colors' onClick={()=> setSideBarOpen(true)}>
              <Menu className='w-5 h-5 text-gray-200'/>
          </button>
       </div>
       {/* chat header */}
       <div className='mb-6 bg-gray-800 rounded-lg border border-gray-700 p-4'>
         <div className='flex items-center gap-4'>
            {
                user ? (
                <>
                  <div className='relative'>
                     <div className='w-14 h-14 flex items-center justify-center bg-gray-700 rounded-full'>
                          <UserCircle className='w-8 h-8 text-gray-300'/>
                     </div>
                     {/* user onl;ine serup */}
                     {
                      isOnlineUsers && (
                        <span className='absolute -bottom-1 -right-1 bg-green-400 border-2 border-gray-800 w-5 h-5 rounded-full'>
                            <span className='absolute inset-0 bg-green-500 rounded-full animate-ping opacity-75'></span>
                        </span>
                      )
                     }
                  </div>

                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-4 mb-1'>
                         <h2 className='text-2xl text-white font-bold truncate'>{user?.name}</h2>
                    </div>
                      {/* to typing status */}
                      <div className='flex items-center gap-2'>
                           {
                            isTyping ? (
                               <div className='flex items-center gap-2 text-sm'>
                                   <div className='flex gap-1'>
                                       <div className='text-blue-500 animate-bounce w-1.5 h-1.5 rounded-full'></div>
                                       <div className='text-blue-500 animate-bounce w-1.5 h-1.5 rounded-full' style={{animationDelay:"0.1s"}}></div>
                                       <div className='text-blue-500 animate-bounce w-1.5 h-1.5 rounded-full' style={{animationDelay:"0.2s"}}></div>
                                      
                                   </div>
                                    <span className='text-blue-500 font-medium '>typing...</span>
                               </div>
                            ) : (
                              <div className='flex items-center gap-2'>
                                <div className= {`w-2 h-2 rounded-full ${isOnlineUsers ? "bg-green-500" : "bg-gray-500"}`}></div>
                                <span className={`text-sm font-medium ${isOnlineUsers ? "text-green-400" : "text-gray-400"}`}>
                                   {
                                    isOnlineUsers ? "Online" : "Offline"
                                   }
                                </span>
                                
                              </div>
                            )
                           }
                      </div>
                  </div>
                  
                </>
                ) : (
                <div className='flex items-center gap-4'>
                  <div className='w-14 h-14 flex items-center justify-center bg-gray-700 rounded-full'>
                          <UserCircle className='w-8 h-8 text-gray-300'/>
                  </div>
                  <div >
                         <h2 className='text-2xl text-white font-bold truncate'>Select a converstion</h2>
                         <p className='text-sm text-gray-500 mt-1 '>Please select a chat from sidebar to start messaging</p>
                    </div>

                </div>)
            }
         </div>
       </div>
    </>
  )
}

export default ChatHeader