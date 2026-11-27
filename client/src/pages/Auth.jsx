import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'
export default function Auth({ mode='login' }) {
  const isRegister = mode==='register'
  const [form,setForm] = useState({name:'',email:'',password:''})
  const [error,setError] = useState('')
  const [loading,setLoading] = useState(false)
  const navigate = useNavigate()
  const update = e => setForm({...form,[e.target.name]:e.target.value})
  async function submit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const {data} = await api.post(`/auth/${isRegister?'register':'login'}`,form)
      localStorage.setItem('vv-token',data.token)
      localStorage.setItem('vv-user',JSON.stringify(data.user))
      navigate('/dashboard')
    } catch(err) { setError(err.response?.data?.message || 'Could not connect. Check that the API server is running.') }
    finally { setLoading(false) }
  }
  return <section className="auth-section"><form className="auth-card" onSubmit={submit}><div className="eyebrow">WELCOME TO THE VAULT</div><h1>{isRegister?'Create your':'Come on'} <em>{isRegister?'collector account':'back.'}</em></h1><p>{isRegister?'Join a community of people who value the stories behind objects.':'Your next favourite find might be waiting.'}</p>{isRegister&&<label>Your name<input name="name" value={form.name} onChange={update} required/></label>}<label>Email address<input type="email" name="email" value={form.email} onChange={update} required/></label><label>Password<input type="password" name="password" value={form.password} onChange={update} minLength="8" required/></label>{error&&<p className="error-text">{error}</p>}<button className="button button-primary full-button" disabled={loading}>{loading?'Please wait...':isRegister?'Create account':'Sign in'}</button><div className="auth-switch">{isRegister?'Already have an account?':'New to Vintage Vault?'} <Link to={isRegister?'/login':'/register'}>{isRegister?'Sign in':'Create an account'}</Link></div></form></section>
}
