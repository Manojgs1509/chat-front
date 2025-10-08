"use client";
import Loading from '@/components/Loading';
import { useAppData, USER_SERVICE_URL } from '@/context/AppContext';
import axios from 'axios';
import { ArrowRight, Loader2, Mail } from 'lucide-react'
import { redirect, useRouter } from 'next/navigation';
import React, { useState } from 'react'
import toast from 'react-hot-toast';


const LoginPage = () => {

      const {isAuth,loading:userLoading}=useAppData()
      const [email,setEmail]=useState<string>("");
      const [loading, setLoading] = useState<boolean>(false);
      const router=useRouter();

      const handleSumbit=async(e:React.FormEvent<HTMLElement>):Promise<void>=>{
        e.preventDefault()
        setLoading(true);
        try {
            
            const {data}=await axios.post(`${USER_SERVICE_URL}/v1/api/login`,{
                email
            })
            toast.success(data.message)
            console.log(data);
             
            router.push(`/verify?email=${email}`)

        } catch (error:any) {
            toast.error(error.response.data.message);
           
        }finally{
            setLoading(false)
        }
      }

      if(userLoading) return <Loading/>

      if(isAuth) redirect("/chat")
  return (
    <div className='min-h-screen bg-gray-900 flex  items-center justify-center p-4'>
        <div className='max-w-md w-full'>
            <div className='bg-gray-800 border border-gray-700 rounded-lg p-8'>
                <div className='text-center mb-8'>
                    <div className='mx-auto h-20 w-20 bg-blue-600 rounded-lg flex items-center justify-center mb-6'>
                        <Mail size={40} className='text-white'/>    
                    </div>
                    <h1 className='text-4xl text-white font-bold mb-3'>Welcome To ChatApp</h1>
                    <p className='text-lg text-gray-300 '>Enter your email to continue  journey </p>
                </div>
                <form onSubmit={handleSumbit} className='space-y-6'>
                     <div>
                         <label htmlFor="email" 
                   className='block text-sm font-medium text-gray-300 mb-2'>Email Address</label>
                   <input type="email"
                    id='email' 
                    value={email}
                    onChange={(e)=> setEmail(e.target.value)}
                    className='w-full px-4 py-4 bg-gray-700 border border-gray-600 text-white rounded-lg placeholder-gray-400' placeholder='Enter your email address' required/>
                     </div>
                     <button type='submit' className='text-white w-full px-6 py-4 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold disabled:opacity-50 disabled:cursor-not-allowed ' disabled={loading}>
                         {
                            loading ? (
                                 <div className='flex items-center justify-center gap-2'>
                            <span>Sending otp to your email....</span>
                            <Loader2 className='w-5 h-5'/>
                            </div>
                            ) : (
                                <div className='flex items-center justify-center gap-2'>
                            <span>Send verification</span>
                            <ArrowRight className='w-5 h-5'/>
                            </div>
                            )
                         }
                         
                     </button>
                </form>
            </div>
        </div>
    </div>
  )
}

export default LoginPage