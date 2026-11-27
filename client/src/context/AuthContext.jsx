import {createContext,useContext,useEffect,useState} from 'react'
import api from '../utils/api'
const C=createContext(null)
export function AuthProvider({children}){
 const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('vv-user')||'null')}catch{return null}})
 const [loading,setLoading]=useState(false)
 const save=data=>{localStorage.setItem('vv-token',data.token);localStorage.setItem('vv-user',JSON.stringify(data.user));setUser(data.user);return data.user}
 const login=async credentials=>{const {data}=await api.post('/auth/login',credentials);return save(data)}
 const register=async details=>{const {data}=await api.post('/auth/register',details);return save(data)}
 const logout=()=>{localStorage.removeItem('vv-token');localStorage.removeItem('vv-user');setUser(null)}
 useEffect(()=>{if(!localStorage.getItem('vv-token'))return;setLoading(true);api.get('/auth/me').then(({data})=>{setUser(data.user);localStorage.setItem('vv-user',JSON.stringify(data.user))}).catch(logout).finally(()=>setLoading(false))},[])
 return <C.Provider value={{user,loading,login,register,logout}}>{children}</C.Provider>
}
export const useAuth=()=>useContext(C)
