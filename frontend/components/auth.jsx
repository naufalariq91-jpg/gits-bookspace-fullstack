'use client';
import {createContext,useContext,useEffect,useState,useCallback} from 'react';
import {api,errorMessage} from '../lib/api';
const Auth=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(null),[loading,setLoading]=useState(true),[sessionError,setSessionError]=useState('');
 const refresh=useCallback(async()=>{setLoading(true);setSessionError('');try{const r=await api.get('/auth/me');setUser(r.data.data);}catch(e){setUser(null);if(e.response?.status!==401)setSessionError(errorMessage(e));}finally{setLoading(false);}},[]);
 useEffect(()=>{refresh();},[refresh]);
 useEffect(()=>{const id=api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401&&!['/auth/login','/auth/register','/auth/me'].includes(e.config?.url))setUser(null);return Promise.reject(e);});return()=>api.interceptors.response.eject(id);},[]);
 async function signIn(values,register=false){const {data}=await api.post(register?'/auth/register':'/auth/login',values);setUser(data.data.user);setSessionError('');}
 async function signOut(){await api.post('/auth/logout');setUser(null);}
 return <Auth.Provider value={{user,loading,sessionError,refresh,signIn,signOut}}>{children}</Auth.Provider>;
}
export const useAuth=()=>useContext(Auth);
