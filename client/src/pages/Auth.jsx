
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'

export default function Auth({ mode = 'login' }) {
  const isRegister = mode === 'register'
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post(
        `/auth/${isRegister ? 'register' : 'login'}`,
        {
          ...(isRegister ? { name: form.name.trim() } : {}),
          email: form.email.trim().toLowerCase(),
          password: form.password
        }
      )

      const data = response.data

      // Verify the backend response
      if (!data?.token || !data?.user) {
        throw new Error('Invalid response from authentication server.')
      }

      // Save authentication details
      localStorage.setItem('vv-token', data.token)
      localStorage.setItem('vv-user', JSON.stringify(data.user))

      // Notify the header about login
      window.dispatchEvent(new Event('auth-change'))

      // Redirect after successful login
      navigate('/dashboard', { replace: true })

    } catch (err) {
      console.error('Authentication error:', err)

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to sign in. Please check your server.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-section">

      <form className="auth-card" onSubmit={submit}>

        <div className="eyebrow">WELCOME TO THE VAULT</div>

        <h1>
          {isRegister ? 'Create your' : 'Come on'}
          {' '}
          <em>
            {isRegister ? 'collector account' : 'back.'}
          </em>
        </h1>

        <p>
          {isRegister
            ? 'Join a community of people who value the stories behind objects.'
            : 'Your next favourite find might be waiting.'}
        </p>

        {isRegister && (
          <label>
            Your name
            <input
              name="name"
              value={form.name}
              onChange={update}
              placeholder="Enter your name"
              required
            />
          </label>
        )}

        <label>
          Email address
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={update}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={update}
            placeholder="Enter your password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={8}
            required
          />
        </label>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="button button-primary full-button"
          disabled={loading}
        >
          {loading
            ? 'Please wait...'
            : isRegister
              ? 'Create account'
              : 'Sign in'}
        </button>

        <div className="auth-switch">
          {isRegister
            ? 'Already have an account?'
            : 'New to Vintage Vault?'}

          {' '}

          <Link to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </div>

      </form>

    </section>
  )
}
