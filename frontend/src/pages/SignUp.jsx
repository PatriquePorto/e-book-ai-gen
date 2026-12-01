import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import AuthLayout from '../components/auth/AuthLayout'
import Button from '../components/ui/Button'
import FormNotice from '../components/ui/FormNotice'
import PasswordField from '../components/ui/PasswordField'
import PasswordStrength from '../components/ui/PasswordStrength'
import TextField from '../components/ui/TextField'
import useForm from '../hooks/useForm'
import { validateSignUp } from '../lib/validation'

const initialValues = {
  fullName: '',
  email: '',
  password: '',
}

export default function SignUp() {
  const {
    values,
    errors,
    handleChange,
    handleBlur,
    validateAll,
  } = useForm(initialValues, validateSignUp)
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    document.title = 'Create account · E-bookFlow'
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
          <span className="font-medium">Details validated.</span> Account
          creation will be enabled once authentication is connected.
        </>
      ),
    })
  }

  return (
    <AuthLayout>
      <div className="auth-reveal">
        <h1 className="text-balance font-display text-[40px] leading-[1.02] tracking-[-0.015em] text-ink-900 sm:text-[44px]">
          Create your account.
        </h1>
        <p className="mt-2.5 max-w-[330px] text-[14px] leading-relaxed text-ink-500">
          Start turning ideas into beautifully finished books.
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
            id="fullName"
            name="fullName"
            type="text"
            label="Full name"
            placeholder="Ada Lovelace"
            autoComplete="name"
            autoCapitalize="words"
            value={values.fullName}
            onChange={onFieldChange('fullName')}
            onBlur={handleBlur('fullName')}
            error={errors.fullName}
          />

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
            placeholder="Create a password"
            autoComplete="new-password"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
            value={values.password}
            onChange={onFieldChange('password')}
            onBlur={handleBlur('password')}
            error={errors.password}
            hint={
              values.password ? (
                <PasswordStrength value={values.password} />
              ) : (
                'Use 8+ characters with a number or symbol.'
              )
            }
          />
        </div>

        <Button
          type="submit"
          loading={submitting}
          loadingText="Creating account…"
          className="mt-6"
        >
          Create account
          <ArrowRight
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="transition-transform duration-200 ease-smooth group-hover:translate-x-0.5"
          />
        </Button>

        <p className="mt-4 text-center text-[11.5px] leading-relaxed text-ink-500/90">
          By creating an account, you agree to our terms and privacy policy.
        </p>

        {notice ? <FormNotice tone={notice.tone}>{notice.message}</FormNotice> : null}
      </form>

      <p
        className="auth-reveal mt-7 text-center text-[13px] text-ink-500"
        style={{ animationDelay: '140ms' }}
      >
        Already have an account?{' '}
        <Link
          to="/login"
          className="rounded-sm font-medium text-ink-900 underline decoration-line-strong decoration-1 underline-offset-4 transition-colors duration-150 ease-smooth hover:text-pine-700 hover:decoration-pine-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/25 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
