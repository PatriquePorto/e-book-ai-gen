import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import AuthLayout from '../components/auth/AuthLayout'
import Button from '../components/ui/Button'
import Checkbox from '../components/ui/Checkbox'
import FormNotice from '../components/ui/FormNotice'
import PasswordField from '../components/ui/PasswordField'
import TextField from '../components/ui/TextField'
import useForm from '../hooks/useForm'
import { validateLogin } from '../lib/validation'

const initialValues = {
  email: '',
  password: '',
  remember: true,
}

export default function Login() {
  const {
    values,
    errors,
    handleChange,
    handleBlur,
    validateAll,
  } = useForm(initialValues, validateLogin)
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    document.title = 'Sign in · E-bookFlow'
  }, [])

  const onFieldChange = (name) => (event) => {
    setNotice(null)
    handleChange(name)(event)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setNotice(null)

    const nextErrors = validateAll()
    const firstInvalid = Object.keys(nextErrors)[0]

    if (firstInvalid) {
      requestAnimationFrame(() => {
        document.getElementById(firstInvalid)?.focus()
      })
      return
    }

    setSubmitting(true)
    // Placeholder for the auth API call so the loading state stays testable.
    await new Promise((resolve) => setTimeout(resolve, 900))
    setSubmitting(false)
    setNotice({
      tone: 'success',
      message: (
        <>
          <span className="font-medium">Details validated.</span> Sign-in will
          be enabled once authentication is connected.
        </>
      ),
    })
  }

  return (
    <AuthLayout>
      <div className="auth-reveal">
        <h1 className="text-balance font-display text-[40px] leading-[1.02] tracking-[-0.015em] text-ink-900 sm:text-[44px]">
          Welcome back.
        </h1>
        <p className="mt-2.5 max-w-[330px] text-[14px] leading-relaxed text-ink-500">
          Pick up where you left off — your drafts are waiting.
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="auth-reveal mt-8"
        style={{ animationDelay: '70ms' }}
      >
        <div className="space-y-3">
          <TextField
            id="email"
            name="email"
            type="email"
            label="Email address"
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            value={values.email}
            onChange={onFieldChange('email')}
            onBlur={handleBlur('email')}
            error={errors.email}
          />

          <PasswordField
            id="password"
            name="password"
            label="Password"
            placeholder="Enter your password"
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            value={values.password}
            onChange={onFieldChange('password')}
            onBlur={handleBlur('password')}
            error={errors.password}
            labelAction={
              <button
                type="button"
                onClick={() =>
                  setNotice({
                    tone: 'info',
                    message: (
                      <>
                        <span className="font-medium">
                          Password reset is coming.
                        </span>{' '}
                        It will be available once authentication is connected.
                      </>
                    ),
                  })
                }
                className="-my-1 inline-flex items-center rounded-sm py-1 text-[12.5px] font-medium text-ink-500 transition-colors duration-150 ease-smooth hover:text-pine-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/20 focus-visible:ring-offset-2"
              >
                Forgot password?
              </button>
            }
          />
        </div>

        <div className="mt-1 flex items-center justify-between">
          <Checkbox
            id="remember"
            label="Remember me"
            checked={values.remember}
            onChange={handleChange('remember')}
          />
        </div>

        <Button
          type="submit"
          loading={submitting}
          loadingText="Signing in…"
          className="mt-6"
        >
          Sign in
          <ArrowRight
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="transition-transform duration-200 ease-smooth group-hover:translate-x-0.5"
          />
        </Button>

        {notice ? <FormNotice tone={notice.tone}>{notice.message}</FormNotice> : null}
      </form>

      <p
        className="auth-reveal mt-7 text-center text-[13px] text-ink-500"
        style={{ animationDelay: '140ms' }}
      >
        New to E-bookFlow?{' '}
        <Link
          to="/signup"
          className="rounded-sm font-medium text-ink-900 underline decoration-line-strong decoration-1 underline-offset-4 transition-colors duration-150 ease-smooth hover:text-pine-700 hover:decoration-pine-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/25 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
