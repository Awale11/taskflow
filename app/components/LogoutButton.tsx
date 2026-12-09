"use client"

import { authClient } from '@/lib/auth-client';
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

export default function LogoutButton() {

    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleLogout = async()=> {
        setLoading(true);

         try {
        //Better Auth'ın mevcut kullanıcının session'ını sonlandırmasını sağlar.
        const { error } = await authClient.signOut();

        if(error) {
            console.error('Logout failed:', error.message);
            return;
        }

        //Logout başarılıysa Login sayfasına yönlendir.
        router.push('/login');
        //Next.js'in mevcut sayfanın sunucu tarafındaki verilerini yeniden değerlendirmesini sağlar.
        router.refresh();
    } catch (error) {
        console.error('Something went wrong during logout:', error);
    } finally {
        setLoading(false);
    }
    }

  return (
    <button
    onClick={handleLogout}
    disabled={loading}
    className='bg-rose-600 text-white px-4 py-2 rounded-md hover:bg-rose-700 transaction-colors disabled:opacity-50 cursor-pointer'
    >
        {loading ? 'Loggin out...' : 'Logount'}
    </button>
  )
}
