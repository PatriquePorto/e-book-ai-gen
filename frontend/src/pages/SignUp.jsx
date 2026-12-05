import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, LayoutTemplate, Sparkles } from 'lucide-react'
import AuthLayout from '../components/auth/AuthLayout'
import Button from '../components/ui/Button'
import FormNotice from '../components/ui/FormNotice'
import PasswordField from '../components/ui/PasswordField'
import PasswordStrength from '../components/ui/PasswordStrength'
import TextField from '../components/ui/TextField'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useForm from '../hooks/useForm'
import { validateSignUp } from '../lib/validation'
import { pricingPlans } from '../data/pricing'
import { templates } from '../data/templates'
import { api_base_url } from '../helper'

const initialValues = {
  fullName: '',
  email: '',
  password: '',
}

export default function SignUp() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const {
    values,
    errors,
    handleChange,
    handleBlur,
    validateAll,
  } = useForm(initialValues, validateSignUp)
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)
  const [created, setCreated] = useState(false)

  const plan = pricingPlans.find((item) => item.id === searchParams.get('plan'))
  const template = templates.find(
    (item) => item.id === searchParams.get('template'),
  )

  useDocumentTitle('Criar conta · E-bookFlow')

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

    try {
      const response = await fetch(`${api_base_url}/signUp`, {
        mode: 'cors',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: values.fullName.trim(),
          email: values.email.trim(),
          password: values.password,
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok || !data?.success) {
        setNotice({
          tone: 'error',
          message: (
            <>
              <span className="font-medium">Não foi possível criar sua conta.</span>{' '}
              {data?.msg || 'Tente novamente em alguns instantes.'}
            </>
          ),
        })
        return
      }

      setCreated(true)
    } catch (error) {
      setNotice({
        tone: 'error',
        message: (
          <>
            <span className="font-medium">Erro de conexão.</span>{' '}
            {error instanceof Error
              ? error.message
              : 'Tente novamente em alguns instantes.'}
          </>
        ),
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (created) {
    return (
      <AuthLayout>
        <div className="auth-reveal text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-pine-50 text-pine-700 ring-1 ring-pine-200/70">
            <CheckCircle2 size={26} strokeWidth={1.7} aria-hidden="true" />
          </span>

          <h1 className="mt-6 text-balance font-display text-[40px] leading-[1.02] tracking-[-0.015em] text-ink-900 sm:text-[44px]">
            Conta criada.
          </h1>
          <p className="mx-auto mt-3 max-w-[330px] text-[14px] leading-relaxed text-ink-500">
            Seu estúdio editorial está pronto. Entre com{' '}
            <span className="font-medium text-ink-800">{values.email.trim()}</span>{' '}
            para começar a escrever.
          </p>

          <Button
            type="button"
            onClick={() => navigate('/login')}
            className="mt-7"
          >
            Entrar na minha conta
            <ArrowRight
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="transition-transform duration-200 ease-smooth group-hover:translate-x-0.5"
            />
          </Button>

          <p className="mt-6 text-[13px] text-ink-500">
            <Link
              to="/landing"
              className="rounded-sm font-medium text-ink-900 underline decoration-line-strong decoration-1 underline-offset-4 transition-colors duration-150 ease-smooth hover:text-pine-700 hover:decoration-pine-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50"
            >
              Voltar ao site
            </Link>
          </p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div className="auth-reveal">
        <h1 className="text-balance font-display text-[40px] leading-[1.02] tracking-[-0.015em] text-ink-900 sm:text-[44px]">
          Crie sua conta.
        </h1>
        <p className="mt-2.5 max-w-[330px] text-[14px] leading-relaxed text-ink-500">
          Comece a transformar ideias em livros finalizados com cuidado
          editorial.
        </p>

        {plan || template ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {plan ? (
              <p className="inline-flex items-center gap-1.5 rounded-full border border-pine-200/80 bg-pine-50/80 px-3 py-1.5 text-[11.5px] font-medium text-pine-800">
                <Sparkles size={12} strokeWidth={2} aria-hidden="true" />
                Plano selecionado: {plan.name}
              </p>
            ) : null}
            {template ? (
              <p className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11.5px] font-medium text-ink-600">
                <LayoutTemplate size={12} strokeWidth={2} aria-hidden="true" />
                Template: {template.name}
              </p>
            ) : null}
          </div>
        ) : null}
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
            label="Nome completo"
            placeholder="Seu nome completo"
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
            label="E-mail"
            placeholder="voce@exemplo.com"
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
            label="Senha"
            placeholder="Crie uma senha"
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
                'Use 8+ caracteres com um número ou símbolo.'
              )
            }
          />
        </div>

        <Button
          type="submit"
          loading={submitting}
          loadingText="Criando conta…"
          className="mt-6"
        >
          Criar conta
          <ArrowRight
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="transition-transform duration-200 ease-smooth group-hover:translate-x-0.5"
          />
        </Button>

        <p className="mt-4 text-center text-[11.5px] leading-relaxed text-ink-500">
          Ao criar uma conta, você concorda com os termos e a política de
          privacidade.
        </p>

        {notice ? <FormNotice tone={notice.tone}>{notice.message}</FormNotice> : null}
      </form>

      <p
        className="auth-reveal mt-7 text-center text-[13px] text-ink-500"
        style={{ animationDelay: '140ms' }}
      >
        Já tem uma conta?{' '}
        <Link
          to="/login"
          className="rounded-sm font-medium text-ink-900 underline decoration-line-strong decoration-1 underline-offset-4 transition-colors duration-150 ease-smooth hover:text-pine-700 hover:decoration-pine-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50"
        >
          Entrar
        </Link>
      </p>
    </AuthLayout>
  )
}
