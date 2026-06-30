/**
 * RegisterPage — public registration page for AI Code Review Assistant.
 * Performs field-level validation on blur and on submit, shows password
 * visibility toggles, maps API errors to field-level messages, and redirects
 * to /login with registered=true state after a successful registration.
 */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Code2,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react'
import api from '../services/api'

// ─── Constants ────────────────────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// ─── Pure validation helpers ───────────────────────────────────────────────────

/**
 * Validates one or all fields.
 * @param {string|undefined} fieldName - Validate only this field when provided; all fields when undefined.
 * @param {{ name: string, email: string, password: string, confirmPassword: string }} fields
 * @returns {{ [field: string]: string }} - Map of field → error message.
 */
function validate(fieldName, fields) {
  const errs = {}

  const check = (name) => {
    switch (name) {
      case 'name':
        if (!fields.name.trim())
          errs.name = 'Full name is required'
        else if (fields.name.trim().length < 2)
          errs.name = 'Name must be at least 2 characters'
        else if (fields.name.trim().length > 100)
          errs.name = 'Name must be 100 characters or less'
        break

      case 'email':
        if (!fields.email.trim())
          errs.email = 'Email is required'
        else if (!EMAIL_REGEX.test(fields.email.trim()))
          errs.email = 'Enter a valid email address'
        break

      case 'password':
        if (!fields.password)
          errs.password = 'Password is required'
        else if (fields.password.length < 8)
          errs.password = 'Password must be at least 8 characters'
        else if (!/\d/.test(fields.password))
          errs.password = 'Password must contain at least one number'
        break

      case 'confirmPassword':
        if (!fields.confirmPassword)
          errs.confirmPassword = 'Please confirm your password'
        else if (fields.confirmPassword !== fields.password)
          errs.confirmPassword = 'Passwords do not match'
        break

      default:
        break
    }
  }

  if (fieldName) {
    check(fieldName)
  } else {
    check('name')
    check('email')
    check('password')
    check('confirmPassword')
  }

  return errs
}

// ─── Small sub-components ─────────────────────────────────────────────────────

function FieldError({ message }) {
  if (!message) return null
  return (
    <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
      <AlertCircle size={12} />
      {message}
    </p>
  )
}

function inputCls(field, errors, touched) {
  const hasError = touched[field] && errors[field]
  const isValid  = touched[field] && !errors[field]
  return [
    'w-full bg-gray-800 rounded-lg px-4 py-3 text-sm text-white',
    'placeholder-gray-500 border transition-colors',
    'focus:outline-none focus:ring-2',
    hasError
      ? 'border-red-500 focus:ring-red-500/30'
      : isValid
      ? 'border-green-500/50 focus:ring-blue-500/30 focus:border-blue-500'
      : 'border-gray-700 focus:ring-blue-500/30 focus:border-blue-500',
  ].join(' ')
}

// ─── Page component ───────────────────────────────────────────────────────────

export default function RegisterPage() {
  const navigate = useNavigate()

  const [fields, setFields] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors]   = useState({})
  const [touched, setTouched] = useState({})
  const [isLoading, setIsLoading]             = useState(false)
  const [isSuccess, setIsSuccess]             = useState(false)
  const [serverError, setServerError]         = useState(null)
  const [showPassword, setShowPassword]       = useState(false)
  const [showConfirm,  setShowConfirm]        = useState(false)

  // ── Handlers ────────────────────────────────────────────────────────────────

  function handleChange(field, value) {
    const next = { ...fields, [field]: value }
    setFields(next)
    if (touched[field]) {
      const fieldErrs = validate(field, next)
      setErrors((prev) => ({ ...prev, [field]: fieldErrs[field] }))
    }
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const fieldErrs = validate(field, fields)
    setErrors((prev) => ({ ...prev, [field]: fieldErrs[field] }))
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const allErrors = validate(undefined, fields)
    setErrors(allErrors)
    setTouched({ name: true, email: true, password: true, confirmPassword: true })

    if (Object.keys(allErrors).length > 0) return

    setIsLoading(true)
    setServerError(null)

    try {
      await api.post('/api/v1/auth/register', {
        name:     fields.name.trim(),
        email:    fields.email.trim(),
        password: fields.password,
      })

      setIsSuccess(true)
      setTimeout(() => navigate('/login', { state: { registered: true } }), 1500)
    } catch (err) {
      const status = err.response?.status
      const msg    = err.response?.data?.message ?? ''

      if (status === 409) {
        setErrors((prev) => ({ ...prev, email: 'This email is already registered' }))
        setTouched((prev) => ({ ...prev, email: true }))
      } else if (status === 400 && msg) {
        const lower = msg.toLowerCase()
        if (lower.includes('name')) {
          setErrors((prev) => ({ ...prev, name: msg }))
          setTouched((prev) => ({ ...prev, name: true }))
        } else if (lower.includes('email')) {
          setErrors((prev) => ({ ...prev, email: msg }))
          setTouched((prev) => ({ ...prev, email: true }))
        } else if (lower.includes('password')) {
          setErrors((prev) => ({ ...prev, password: msg }))
          setTouched((prev) => ({ ...prev, password: true }))
        } else {
          setServerError(msg)
        }
      } else {
        setServerError('Something went wrong. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-gray-900 rounded-xl border border-gray-800 p-8 space-y-6">

        {/* Header — always visible */}
        <div className="text-center space-y-1">
          <div className="flex justify-center mb-3">
            <Code2 className="text-blue-500" size={32} />
          </div>
          <h1 className="text-xl font-semibold text-white">Create an account</h1>
          <p className="text-sm text-gray-400">Start reviewing code smarter with AI</p>
        </div>

        {/* Success state replaces form */}
        {isSuccess ? (
          <div className="text-center space-y-3 py-6">
            <div className="flex justify-center">
              <div className="w-14 h-14 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="text-green-400" size={28} />
              </div>
            </div>
            <h2 className="text-lg font-medium text-white">Account created!</h2>
            <p className="text-sm text-gray-400">Redirecting you to sign in...</p>
          </div>
        ) : (
          <>
            {/* Server error banner */}
            {serverError && (
              <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                <AlertCircle className="text-red-400 mt-0.5 shrink-0" size={16} />
                <p className="text-red-400 text-sm">{serverError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">

              {/* Full Name */}
              <div className="space-y-1">
                <label htmlFor="name" className="block text-sm font-medium text-gray-300">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={fields.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  onBlur={() => handleBlur('name')}
                  placeholder="John Doe"
                  autoComplete="name"
                  className={inputCls('name', errors, touched)}
                />
                <FieldError message={touched.name && errors.name} />
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={fields.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={inputCls('email', errors, touched)}
                />
                <FieldError message={touched.email && errors.email} />
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={fields.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    onBlur={() => handleBlur('password')}
                    placeholder="Min. 8 characters"
                    autoComplete="new-password"
                    className={`${inputCls('password', errors, touched)} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <FieldError message={touched.password && errors.password} />
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    value={fields.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                    onBlur={() => handleBlur('confirmPassword')}
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                    className={`${inputCls('confirmPassword', errors, touched)} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition-colors"
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <FieldError message={touched.confirmPassword && errors.confirmPassword} />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading || isSuccess}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    Creating account...
                  </>
                ) : (
                  'Create account'
                )}
              </button>
            </form>

            <p className="text-center text-sm text-gray-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
              >
                Sign in
              </Link>
            </p>
          </>
        )}

      </div>
    </div>
  )
}
