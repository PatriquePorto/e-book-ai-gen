import { useCallback } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import AuthLayout from '../components/auth/AuthLayout'
import EmailField from '../components/auth/EmailField'
import Button from '../components/ui/Button'
import Checkbox from '../components/ui/Checkbox'
import PasswordField from '../components/ui/PasswordField'
import { api_base_url } from '../helper'
import useAuthSubmit from '../hooks/useAuthSubmit'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useForm from '../hooks/useForm'
import { translateAuthMessage } from '../lib/authMessages'
import { firstName } from '../lib/format'
import { saveSession } from '../lib/session'
import { validateLogin } from '../lib/validation'

const initialValues = {
  email: '',
  password: '',
  remember: true,
}

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    values,
    errors,
    handleChange,
    handleBlur,
    validateAll,
  } = useForm(initialValues, validateLogin)

  const from = location.state?.from || '/dashboard'

  const login = useCallback(async () => {
    let response

    try {
      response = await fetch(`${api_base_url}/login`, {
        mode: 'cors',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: values.email.trim(),
          password: values.password,
        }),
      })
    } catch {
      throw new Error(
        'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
      )
    }

    const data = await response.json().catch(() => null)

    if (!response.ok || !data?.success) {
      throw new Error(
        translateAuthMessage(
          data?.msg,
          'Não foi possível entrar. Tente novamente.',
        ),
      )
    }

    saveSession(data.token, data.user)

    toast.success(
      `Bem-vindo de volta${
        data.user?.name ? `, ${firstName(data.user.name)}` : ''
      }.`,
      {
        description: 'Seu estúdio está pronto para o próximo capítulo.',
      },
    )

    navigate(from, { replace: true })
  }, [from, navigate, values.email, values.password])

  const handleError = useCallback((error) => {
    toast.error('Não foi possível entrar', {
      description:
        error instanceof Error
          ? error.message
          : 'Tente novamente em alguns instantes.',
    })
  }, [])

  const { submitting, onFieldChange, handleSubmit } = useAuthSubmit({
    handleChange,
    validateAll,
    submit: login,
    onError: handleError,
  })

  useDocumentTitle('Entrar · E-bookFlow')

  return (
    <AuthLayout>
      <div className="auth-reveal">
        <h1 className="text-balance font-display text-[40px] leading-[1.02] tracking-[-0.015em] text-ink-900 sm:text-[44px]">
          Bem-vindo de volta.
        </h1>
        <p className="mt-2.5 max-w-[330px] text-[14px] leading-relaxed text-ink-500">
          Continue de onde parou — seus rascunhos estão esperando.
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="auth-reveal mt-8"
        style={{ animationDelay: '70ms' }}
      >
        <div className="space-y-3">
          <EmailField
            value={values.email}
            onChange={onFieldChange('email')}
            onBlur={handleBlur('email')}
            error={errors.email}
          />

          <PasswordField
            id="password"
            name="password"
            label="Senha"
            placeholder="Digite sua senha"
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
                  toast.info('Recuperação de senha em breve', {
                    description:
                      'O fluxo de redefinição estará disponível quando a autenticação for estendida.',
                  })
                }
                className="-my-1 inline-flex items-center rounded-sm py-1 text-[12.5px] font-medium text-ink-500 transition-colors duration-150 ease-smooth hover:text-pine-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2"
              >
                Esqueceu a senha?
              </button>
            }
          />
        </div>

        <div className="mt-1 flex items-center justify-between">
          <Checkbox
            id="remember"
            label="Lembrar de mim"
            checked={values.remember}
            onChange={handleChange('remember')}
          />
        </div>

        <Button
          type="submit"
          loading={submitting}
          loadingText="Entrando…"
          className="mt-6"
        >
          Entrar
          <ArrowRight
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="transition-transform duration-200 ease-smooth group-hover:translate-x-0.5"
          />
        </Button>
      </form>

      <p
        className="auth-reveal mt-7 text-center text-[13px] text-ink-500"
        style={{ animationDelay: '140ms' }}
      >
        Ainda não tem conta?{' '}
        <Link
          to="/signup"
          className="rounded-sm font-medium text-ink-900 underline decoration-line-strong decoration-1 underline-offset-4 transition-colors duration-150 ease-smooth hover:text-pine-700 hover:decoration-pine-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50"
        >
          Criar uma conta
        </Link>
      </p>
    </AuthLayout>
  )
}
