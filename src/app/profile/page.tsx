"use client"
import { useAppData, USER_SERVICE_URL } from '@/context/AppContext'
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import Cookies from 'js-cookie';
import axios from 'axios';
import toast from 'react-hot-toast';
import Loading from '@/components/Loading';

const ProfilePage = () => {
    const {user,isAuth,loading,setUser}=useAppData();
    const [name,setName]=useState<string | undefined>("")
    const [isEdit,setIsEdit]=useState(false);

    const router=useRouter();

    const editHandler=()=>{
         
        setIsEdit(!isEdit);
        setName(user?.name);
    }

    const handleSumbit=async(e:any)=>{
        e.preventDefault();
        const token=Cookies.get("token")
        try {
            const {data}=await axios.post(`${USER_SERVICE_URL}/v1/api/update/user`,{name},{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            })
            Cookies.set("token",data.token,{
                expires:15,
                secure:false,
                path:"/"
            })
            toast.success(data.message)
            setIsEdit(false)
        } catch (error : any) {

            toast.error(error.response.data.message)
        }
    }

    useEffect(()=>{
         if(!isAuth && !loading){
            router.push("/login")
         }
    },[isAuth,loading,router])

    if(loading)  return <Loading/>;

  return (
    <div>ProfilePage</div>
  )
}

export default ProfilePage