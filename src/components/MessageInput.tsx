import { Flag, Loader2, Paperclip, Send, X } from 'lucide-react';
import React, { useState } from 'react'

interface MessageInputProps{
     
    message:string;
    selectedUser:string | null;
    setMessage:(message:string)=> void;
    handleMessageSend:(e:any,image:File | null)=> void
}

const MessageInput = ({message,setMessage,selectedUser,handleMessageSend}:MessageInputProps) => {
    const [image,setImage]=useState<File | null>(null);
    const [isUploading,setIsUploading]=useState(false);

    const handleSubmit=async(e:any)=>{
        e.preventDefault();
        if(!message.trim() && !image)return

        setIsUploading(true)
        await handleMessageSend(e,image)
        setImage(null)
        setIsUploading(false)
    }

    if(!selectedUser) return null;
     
  return (
      
        <form  onSubmit={handleSubmit} className='flex flex-col gap-2 border-t border-gray-700 pt-2'>
            {
                image && <div className='relative w-fit'>
                        <img src={URL.createObjectURL(image)} alt="preview"  className='w-24 h-24 object-cover  rounded-lg border border-gray=600'/>
                        <button onClick={()=>setImage(null)} type='button' className='absolute -top-2 -right-2 bg-black rounded-full p-1'>
                            <X className='w-4 h-4 text-white'/>
                        </button>
                </div>
            }
            <div className='flex items-center gap-2'>
                  <label className='cursor-pointer bg-gray-800 hover:bg-gray-700 rounded-lg px-3 py-2 transition-colors'>
                      <Paperclip size={18} className='text-gray-300'/>
                      <input type="file" className='hidden' accept='image/*' onChange={e=>{
                         const file=e.target.files?.[0];
                         if(file && file.type.startsWith("image/")){
                            setImage(file)
                         }
                      }} />
                  </label>
                  <input type="text"
                   className='flex-1 bg-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-300' 
                   value={message}
                   placeholder={image ? "Add a caption..." : "Type a message here..."}
                   onChange={(e)=> setMessage(e.target.value)}
                  />
                  <button type='submit' 
                  disabled={(!image && !message) || isUploading}
                  className='bg-blue-700 hover:bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2'
                  >
                    {
                        isUploading ? (
                            <Loader2 className='w-4 h-4 animate-spin'/>
                        ):(
                            <Send className='w-4 h-4'/>
                        )
                    }
                  </button>
            </div>
        </form>
  )
}

export default MessageInput