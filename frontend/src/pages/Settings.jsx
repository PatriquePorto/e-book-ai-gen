import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Layers,
  Loader2,
  LockKeyhole,
  Palette,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import Dialog from '../components/ui/Dialog'
import PageHeader from '../components/ui/PageHeader'
import TextField from '../components/ui/TextField'
import PasswordField from '../components/ui/PasswordField'
import PasswordStrength from '../components/ui/PasswordStrength'
import { buttonClass } from '../components/ui/buttonStyles'
import { READER_FONT_SIZES } from '../lib/reader'
import useDocumentTitle from '../hooks/useDocumentTitle'
import { initials } from '../lib/format'
import { getPreferences, resetPreferences, savePreferences } from '../lib/preferences'
import { clearSession, getUser, updateSessionUser } from '../lib/session'
import { changePassword, deleteAccount, updateProfile } from '../lib/userApi'
import {
  chapterOptions,
  ebookThemes,
  languages,
  writingStyles,
} from '../data/generationOptions'

const EASE = [0.23, 1, 0.32, 1]
const NAME_MIN = 2
const NAME_MAX = 80
const PASSWORD_MIN = 8
const PASSWORD_MAX = 128

const INPUT_CLASS =
  'h-10 w-full rounded-xl border border-line bg-white px-3.5 text-[13px] text-ink-900 shadow-input outline-none transition-[border-color,box-shadow] duration-150 hover:border-line-strong focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10'

const TILE_TONE = 'transition-[border-color,background-color,box-shadow] duration-150 ease-smooth'

function tileClass(active) {
  return active
    ? 'border-primary-400 bg-primary-50 shadow-[0_0_0_1px_rgba(82,102,184,0.2)]'
    : 'border-line bg-white hover:border-line-strong hover:bg-canvas/50'
}

function SuccessNotice({ message }) {
  if (!message) return null
  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-xl border border-sage-200/80 bg-sage-50 px-3.5 py-2.5 text-[12px] leading-relaxed text-sage-800 motion-safe:animate-fade-in"
    >
      <CheckCircle2
        size={14}
        strokeWidth={2}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-sage-600"
      />
      {message}
    </p>
  )
}

function SectionCard({
  id,
  icon: Icon,
  tone = 'primary',
  title,
  description,
  children,
  delay = 0,
}) {
  const reduceMotion = useReducedMotion()
  const toneClass =
    tone === 'sage'
      ? 'bg-sage-100 text-sage-700'
      : tone === 'lavender'
        ? 'bg-lavender-100 text-lavender-700'
        : tone === 'danger'
          ? 'bg-danger/10 text-danger'
          : 'bg-primary-100 text-primary-700'

  return (
    <motion.section
      id={id}
      aria-labelledby={`${id}-heading`}
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.3, delay: reduceMotion ? 0 : delay, ease: EASE }}
      className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${toneClass}`}>
          <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2
            id={`${id}-heading`}
            className="font-heading text-[16px] font-bold tracking-[-0.02em] text-ink-950"
          >
            {title}
          </h2>
          <p className="mt-1 max-w-[520px] text-[12.5px] leading-relaxed text-ink-500">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-5">{children}</div>
    </motion.section>
  )
}

export default function Settings() {
  useDocumentTitle('Configurações · E-bookFlow')

  const navigate = useNavigate()
  const [user, setUser] = useState(() => getUser())
  const [profileName, setProfileName] = useState(user?.name || '')
  const [profileErrors, setProfileErrors] = useState({})
  const [profileSaved, setProfileSaved] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)

  const [passwordValues, setPasswordValues] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [passwordSaved, setPasswordSaved] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)

  const [preferences, setPreferences] = useState(() => getPreferences())
  const [preferencesSaved, setPreferencesSaved] = useState('')

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteConfirmation, setDeleteConfirmation] = useState('')
  const [deleteErrors, setDeleteErrors] = useState({})
  const [deleting, setDeleting] = useState(false)

  const updatePreference = (patch) => {
    setPreferences((current) => ({ ...current, ...patch }))
    setPreferencesSaved('')
  }

  const handleProfileSubmit = async (event) => {
    event.preventDefault()
    if (profileSaving) return

    const cleanName = profileName.replace(/\s+/g, ' ').trim()
    if (cleanName.length < NAME_MIN) {
      setProfileErrors({ name: `Use pelo menos ${NAME_MIN} caracteres.` })
      document.getElementById('profile-name')?.focus()
      return
    }
    if (cleanName.length > NAME_MAX) {
      setProfileErrors({ name: `Use no máximo ${NAME_MAX} caracteres.` })
      document.getElementById('profile-name')?.focus()
      return
    }

    setProfileErrors({})
    setProfileSaved('')
    setProfileSaving(true)

    try {
      const updated = await updateProfile({ name: cleanName })
      updateSessionUser({
        name: updated?.name || cleanName,
        ...(updated?.email ? { email: updated.email } : {}),
      })
      const nextUser = { ...(user || {}), ...(updated || {}), name: updated?.name || cleanName }
      setUser(nextUser)
      setProfileName(nextUser.name)
      setProfileSaved('Perfil atualizado. Seu nome já aparece no estúdio.')
      toast.success('Perfil atualizado.', { description: 'Seu nome foi salvo na conta.' })
    } catch (caught) {
      if (caught?.fields?.includes('name')) {
        setProfileErrors({ name: 'Use um nome entre 2 e 80 caracteres.' })
      }
      toast.error('Não foi possível atualizar o perfil', {
        description: caught instanceof Error ? caught.message : undefined,
      })
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordSubmit = async (event) => {
    event.preventDefault()
    if (passwordSaving) return

    const { currentPassword, newPassword, confirmPassword } = passwordValues
    const nextErrors = {}

    if (!currentPassword) {
      nextErrors.currentPassword = 'Informe sua senha atual.'
    }
    if (!newPassword) {
      nextErrors.newPassword = 'Crie uma nova senha.'
    } else if (newPassword.length < PASSWORD_MIN) {
      nextErrors.newPassword = `Use pelo menos ${PASSWORD_MIN} caracteres.`
    } else if (newPassword.length > PASSWORD_MAX) {
      nextErrors.newPassword = `Use no máximo ${PASSWORD_MAX} caracteres.`
    } else if (/^\s+$/.test(newPassword)) {
      nextErrors.newPassword = 'A senha não pode conter apenas espaços.'
    } else if (newPassword === currentPassword) {
      nextErrors.newPassword = 'A nova senha precisa ser diferente da atual.'
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirme a nova senha.'
    } else if (newPassword && confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'As senhas não coincidem.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setPasswordErrors(nextErrors)
      setPasswordSaved('')
      const firstField = ['currentPassword', 'newPassword', 'confirmPassword'].find(
        (field) => nextErrors[field],
      )
      document.getElementById(`settings-${firstField}`)?.focus()
      return
    }

    setPasswordErrors({})
    setPasswordSaved('')
    setPasswordSaving(true)

    try {
      await changePassword({
        currentPassword,
        newPassword,
      })
      setPasswordValues({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordSaved('Senha alterada. Use a nova senha nos próximos acessos.')
      toast.success('Senha atualizada.', {
        description: 'Sua conta continua conectada nesta sessão.',
      })
    } catch (caught) {
      if (caught?.code === 'INVALID_PASSWORD') {
        setPasswordErrors({ currentPassword: 'A senha atual está incorreta.' })
        document.getElementById('settings-currentPassword')?.focus()
      } else if (caught?.fields?.includes('newPassword')) {
        setPasswordErrors({ newPassword: 'Use uma senha entre 8 e 128 caracteres.' })
      }
      toast.error('Não foi possível alterar a senha', {
        description: caught instanceof Error ? caught.message : undefined,
      })
    } finally {
      setPasswordSaving(false)
    }
  }

  const handlePreferencesSubmit = (event) => {
    event.preventDefault()
    const next = savePreferences(preferences)
    setPreferences(next)
    setPreferencesSaved('Preferências salvas para os próximos e-books e para a leitura.')
    toast.success('Preferências salvas.', {
      description: 'Elas serão usadas como padrão ao criar e ler seus e-books.',
    })
  }

  const handleResetPreferences = () => {
    const next = resetPreferences()
    setPreferences(next)
    setPreferencesSaved('Preferências restauradas para o padrão do E-bookFlow.')
    toast.info('Preferências restauradas.', {
      description: 'Tema Moderno, tom Profissional e 8 capítulos.',
    })
  }

  const openDeleteDialog = () => {
    setDeletePassword('')
    setDeleteConfirmation('')
    setDeleteErrors({})
    setDeleteOpen(true)
  }

  const closeDeleteDialog = () => {
    if (deleting) return
    setDeleteOpen(false)
  }

  const handleDeleteAccount = async (event) => {
    event.preventDefault()
    if (deleting) return

    const nextErrors = {}

    if (!deletePassword) {
      nextErrors.password = 'Informe sua senha para confirmar.'
    }

    if (deleteConfirmation.trim().toUpperCase() !== 'EXCLUIR') {
      nextErrors.confirmation = 'Digite EXCLUIR para confirmar a exclusão.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setDeleteErrors(nextErrors)
      const fieldId = nextErrors.password
        ? 'delete-account-password'
        : 'delete-account-confirmation'
      document.getElementById(fieldId)?.focus()
      return
    }

    setDeleteErrors({})
    setDeleting(true)

    try {
      await deleteAccount({ password: deletePassword })
      clearSession()
      resetPreferences()
      setDeleteOpen(false)
      toast.success('Conta excluída.', {
        description:
          'Seus e-books e dados foram removidos permanentemente. Até a próxima.',
      })
      navigate('/', { replace: true })
    } catch (caught) {
      if (caught?.code === 'INVALID_PASSWORD') {
        setDeleteErrors({ password: 'A senha está incorreta.' })
        document.getElementById('delete-account-password')?.focus()
      } else if (caught?.fields?.includes('password')) {
        setDeleteErrors({ password: 'Informe sua senha para confirmar.' })
        document.getElementById('delete-account-password')?.focus()
      }

      toast.error('Não foi possível excluir a conta', {
        description: caught instanceof Error ? caught.message : undefined,
      })
    } finally {
      setDeleting(false)
    }
  }

  const profileDirty = profileName.replace(/\s+/g, ' ').trim() !== (user?.name || '')
  const passwordFilled = Object.values(passwordValues).some(Boolean)
  const deleteConfirmed =
    Boolean(deletePassword) && deleteConfirmation.trim().toUpperCase() === 'EXCLUIR'

  return (
    <div>
      <div className="auth-reveal">
        <PageHeader
          meta={<span>Conta e preferências</span>}
          title="Configurações do estúdio."
          description="Atualize seu perfil, altere sua senha e escolha os padrões que o E-bookFlow usa ao criar e ler seus e-books."
        />
      </div>

      <div className="mt-7 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)]">
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="auth-reveal rounded-2xl border border-line bg-white p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-100 text-[14px] font-semibold text-primary-700">
                {initials(user?.name, user?.email)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-heading text-[16px] font-bold tracking-[-0.02em] text-ink-950">
                  {user?.name || 'Sua conta'}
                </p>
                <p className="truncate text-[12px] text-ink-500">{user?.email}</p>
              </div>
            </div>

            <nav aria-label="Seções das configurações" className="mt-5">
              <ul className="space-y-1">
                {[
                  { href: '#perfil', label: 'Perfil', icon: UserRound },
                  { href: '#seguranca', label: 'Senha e segurança', icon: LockKeyhole },
                  { href: '#preferencias', label: 'Preferências de criação', icon: SlidersHorizontal },
                  { href: '#zona-de-perigo', label: 'Excluir conta', icon: Trash2 },
                ].map(({ href, label, icon: Icon }) => (
                  <li key={href}>
                    <a
                      href={href}
                      className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[12.5px] font-medium text-ink-600 transition-colors duration-150 ease-smooth hover:bg-canvas hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
                    >
                      <Icon size={15} strokeWidth={1.9} aria-hidden="true" className="text-ink-400" />
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-5 flex items-start gap-2.5 border-t border-line/70 pt-4 text-[11.5px] leading-relaxed text-ink-500">
              <Palette size={14} strokeWidth={1.9} aria-hidden="true" className="mt-0.5 shrink-0 text-primary-500" />
              Suas preferências ficam salvas neste navegador. O perfil e a senha são
              protegidos na sua conta.
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <SectionCard
            id="perfil"
            icon={UserRound}
            title="Perfil"
            description="O nome aparece na saudação do dashboard, na sidebar e nos metadados de exportação do EPUB."
          >
            <form noValidate onSubmit={handleProfileSubmit}>
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                  id="profile-name"
                  name="name"
                  label="Nome"
                  value={profileName}
                  onChange={(event) => {
                    setProfileName(event.target.value)
                    setProfileSaved('')
                    if (profileErrors.name) setProfileErrors({})
                  }}
                  maxLength={NAME_MAX}
                  autoComplete="name"
                  error={profileErrors.name}
                  hint={`${profileName.trim().length}/${NAME_MAX} caracteres`}
                />
                <div>
                  <label
                    htmlFor="profile-email"
                    className="mb-2 block text-[13px] font-medium tracking-[-0.005em] text-ink-800"
                  >
                    E-mail
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={user?.email || ''}
                    readOnly
                    aria-describedby="profile-email-hint"
                    className={`${INPUT_CLASS} cursor-not-allowed bg-canvas text-ink-500`}
                  />
                  <p id="profile-email-hint" className="pt-1.5 text-[12px] leading-[18px] text-ink-500">
                    O e-mail de acesso não pode ser alterado por aqui.
                  </p>
                </div>
              </div>

              <div className="mt-2 flex flex-col gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                {profileSaved ? (
                  <div className="flex-1">
                    <SuccessNotice message={profileSaved} />
                  </div>
                ) : (
                  <p className="text-[11.5px] text-ink-500">
                    {profileDirty
                      ? 'Você tem alterações não salvas no perfil.'
                      : 'Seu perfil está atualizado.'}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={profileSaving || !profileDirty}
                  aria-busy={profileSaving || undefined}
                  className={buttonClass({ variant: 'primary', size: 'md', className: 'shrink-0' })}
                >
                  {profileSaving ? (
                    <Loader2 size={14} strokeWidth={2} aria-hidden="true" className="animate-spin" />
                  ) : (
                    <Save size={14} strokeWidth={1.9} aria-hidden="true" />
                  )}
                  {profileSaving ? 'Salvando…' : 'Salvar perfil'}
                </button>
              </div>
            </form>
          </SectionCard>

          <SectionCard
            id="seguranca"
            icon={LockKeyhole}
            tone="sage"
            title="Senha e segurança"
            description="Para trocar a senha, informe a senha atual e escolha uma nova com pelo menos 8 caracteres."
            delay={0.04}
          >
            <form noValidate onSubmit={handlePasswordSubmit}>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <PasswordField
                    id="settings-currentPassword"
                    name="currentPassword"
                    label="Senha atual"
                    placeholder="Sua senha atual"
                    autoComplete="current-password"
                    value={passwordValues.currentPassword}
                    onChange={(event) => {
                      setPasswordValues((current) => ({
                        ...current,
                        currentPassword: event.target.value,
                      }))
                      setPasswordSaved('')
                      if (passwordErrors.currentPassword) {
                        setPasswordErrors((current) => ({ ...current, currentPassword: undefined }))
                      }
                    }}
                    error={passwordErrors.currentPassword}
                  />
                </div>

                <PasswordField
                  id="settings-newPassword"
                  name="newPassword"
                  label="Nova senha"
                  placeholder="Crie uma nova senha"
                  autoComplete="new-password"
                  value={passwordValues.newPassword}
                  onChange={(event) => {
                    setPasswordValues((current) => ({
                      ...current,
                      newPassword: event.target.value,
                    }))
                    setPasswordSaved('')
                    if (passwordErrors.newPassword) {
                      setPasswordErrors((current) => ({ ...current, newPassword: undefined }))
                    }
                  }}
                  error={passwordErrors.newPassword}
                  hint={
                    passwordValues.newPassword ? (
                      <PasswordStrength value={passwordValues.newPassword} />
                    ) : (
                      'Use 8+ caracteres com um número ou símbolo.'
                    )
                  }
                />

                <PasswordField
                  id="settings-confirmPassword"
                  name="confirmPassword"
                  label="Confirmar nova senha"
                  placeholder="Repita a nova senha"
                  autoComplete="new-password"
                  value={passwordValues.confirmPassword}
                  onChange={(event) => {
                    setPasswordValues((current) => ({
                      ...current,
                      confirmPassword: event.target.value,
                    }))
                    setPasswordSaved('')
                    if (passwordErrors.confirmPassword) {
                      setPasswordErrors((current) => ({ ...current, confirmPassword: undefined }))
                    }
                  }}
                  error={passwordErrors.confirmPassword}
                />
              </div>

              {passwordErrors.currentPassword && passwordErrors.newPassword ? (
                <p
                  role="alert"
                  className="mt-1 flex items-start gap-1.5 text-[12px] text-danger motion-safe:animate-fade-in"
                >
                  <AlertCircle size={13} strokeWidth={1.9} aria-hidden="true" className="mt-0.5 shrink-0" />
                  Revise os campos destacados para continuar.
                </p>
              ) : null}

              <div className="mt-2 flex flex-col gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                {passwordSaved ? (
                  <div className="flex-1">
                    <SuccessNotice message={passwordSaved} />
                  </div>
                ) : (
                  <p className="text-[11.5px] text-ink-500">
                    {passwordFilled
                      ? 'Confira a nova senha antes de salvar.'
                      : 'Sua senha atual não é exibida por segurança.'}
                  </p>
                )}
                <div className="flex shrink-0 items-center gap-2">
                  {passwordFilled ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPasswordValues({
                          currentPassword: '',
                          newPassword: '',
                          confirmPassword: '',
                        })
                        setPasswordErrors({})
                        setPasswordSaved('')
                      }}
                      className={buttonClass({ variant: 'ghost', size: 'md' })}
                    >
                      Limpar
                    </button>
                  ) : null}
                  <button
                    type="submit"
                    disabled={passwordSaving || !passwordFilled}
                    aria-busy={passwordSaving || undefined}
                    className={buttonClass({ variant: 'primary', size: 'md' })}
                  >
                    {passwordSaving ? (
                      <Loader2 size={14} strokeWidth={2} aria-hidden="true" className="animate-spin" />
                    ) : (
                      <LockKeyhole size={14} strokeWidth={1.9} aria-hidden="true" />
                    )}
                    {passwordSaving ? 'Alterando…' : 'Alterar senha'}
                  </button>
                </div>
              </div>
            </form>
          </SectionCard>

          <SectionCard
            id="preferencias"
            icon={SlidersHorizontal}
            tone="lavender"
            title="Preferências de criação e leitura"
            description="Esses padrões são carregados automaticamente no criador de e-books e no tamanho da fonte do leitor."
            delay={0.08}
          >
            <form onSubmit={handlePreferencesSubmit}>
              <fieldset>
                <legend className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                  <Palette size={12} strokeWidth={1.9} aria-hidden="true" />
                  Tema visual padrão
                </legend>
                <div
                  role="group"
                  aria-label="Tema visual padrão"
                  className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {ebookThemes.map((option) => {
                    const active = preferences.theme === option.id
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={active}
                        aria-label={`${option.label} (${option.id})`}
                        onClick={() => updatePreference({ theme: option.id })}
                        className={`${TILE_TONE} ${tileClass(active)} flex items-center gap-2 rounded-xl border p-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60`}
                      >
                        <span
                          className="relative flex h-8 w-6 shrink-0 flex-col justify-between overflow-hidden rounded-[2px] border border-black/10 p-1"
                          style={{ background: option.theme.background }}
                          aria-hidden="true"
                        >
                          <span
                            className="block h-1 w-full rounded-full"
                            style={{ background: option.theme.accent }}
                          />
                          <span
                            className="block h-[2px] w-3/4 rounded-full"
                            style={{ background: option.theme.ink, opacity: 0.6 }}
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[11.5px] font-semibold text-ink-900">
                            {option.label}
                          </span>
                          <span className="block truncate text-[10px] text-ink-500">
                            {option.id}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <fieldset className="mt-5">
                <legend className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                  Tom de escrita
                </legend>
                <div
                  role="group"
                  aria-label="Tom de escrita padrão"
                  className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {writingStyles.map((option) => {
                    const active = preferences.style === option.id
                    const Icon = option.icon
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updatePreference({ style: option.id })}
                        className={`${TILE_TONE} ${tileClass(active)} flex flex-col items-start gap-1.5 rounded-xl border p-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60`}
                      >
                        <Icon
                          size={14}
                          strokeWidth={1.9}
                          aria-hidden="true"
                          className={active ? 'text-primary-600' : 'text-ink-400'}
                        />
                        <span className="text-[11.5px] font-semibold text-ink-900">
                          {option.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <fieldset>
                  <legend className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                    Idioma padrão
                  </legend>
                  <select
                    aria-label="Idioma padrão do conteúdo"
                    value={preferences.language}
                    onChange={(event) => updatePreference({ language: event.target.value })}
                    className={`${INPUT_CLASS} mt-2.5`}
                  >
                    {languages.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label} · {option.detail}
                      </option>
                    ))}
                  </select>
                </fieldset>

                <fieldset>
                  <legend className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                    Tamanho de fonte na leitura
                  </legend>
                  <div
                    role="group"
                    aria-label="Tamanho de fonte na leitura"
                    className="mt-2.5 flex items-center gap-1 rounded-xl border border-line bg-white p-1 shadow-input"
                  >
                    {Object.entries(READER_FONT_SIZES).map(([key, option]) => {
                      const active = preferences.readerSize === key
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updatePreference({ readerSize: key })}
                          className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-[11.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 ${
                            active
                              ? 'bg-primary-100 text-primary-700'
                              : 'text-ink-500 hover:bg-canvas hover:text-ink-800'
                          }`}
                        >
                          <Eye size={12} strokeWidth={1.9} aria-hidden="true" />
                          {option.label}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>
              </div>

              <fieldset className="mt-5">
                <legend className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                  <Layers size={12} strokeWidth={1.9} aria-hidden="true" />
                  Número de capítulos padrão
                </legend>
                <div
                  role="group"
                  aria-label="Número de capítulos padrão"
                  className="mt-2.5 grid grid-cols-4 gap-2"
                >
                  {chapterOptions.map((option) => {
                    const active = preferences.chapters === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updatePreference({ chapters: option.value })}
                        className={`${TILE_TONE} ${tileClass(active)} rounded-xl border px-2 py-2.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60`}
                      >
                        <span className="block text-[16px] font-bold leading-none text-ink-950">
                          {option.label}
                        </span>
                        <span className="mt-1.5 block text-[9.5px] font-medium uppercase tracking-[0.08em] text-ink-500">
                          {option.hint}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <div className="mt-5 flex flex-col gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                {preferencesSaved ? (
                  <div className="flex-1">
                    <SuccessNotice message={preferencesSaved} />
                  </div>
                ) : (
                  <p className="text-[11.5px] text-ink-500">
                    Padrão atual: {preferences.theme} · {preferences.style} ·{' '}
                    {preferences.chapters} capítulos.
                  </p>
                )}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetPreferences}
                    className={buttonClass({ variant: 'secondary', size: 'md' })}
                  >
                    <RotateCcw size={14} strokeWidth={1.9} aria-hidden="true" />
                    Restaurar padrões
                  </button>
                  <button
                    type="submit"
                    className={buttonClass({ variant: 'primary', size: 'md' })}
                  >
                    <Save size={14} strokeWidth={1.9} aria-hidden="true" />
                    Salvar preferências
                  </button>
                </div>
              </div>
            </form>
          </SectionCard>

          <SectionCard
            id="zona-de-perigo"
            icon={Trash2}
            tone="danger"
            title="Zona de perigo"
            description="Excluir a conta é permanente. Seu perfil, seus e-books e todo o conteúdo salvo serão removidos do E-bookFlow."
            delay={0.12}
          >
            <div className="rounded-xl border border-danger/20 bg-danger/[0.04] p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-ink-900">
                    Excluir minha conta
                  </p>
                  <p className="mt-1 max-w-[420px] text-[12px] leading-relaxed text-ink-500">
                    Você precisará confirmar sua senha. Esta ação não pode ser desfeita
                    e não há como recuperar os e-books depois.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openDeleteDialog}
                  className={buttonClass({
                    variant: 'danger',
                    size: 'md',
                    className: 'shrink-0',
                  })}
                >
                  <Trash2 size={14} strokeWidth={1.9} aria-hidden="true" />
                  Excluir conta
                </button>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      <Dialog
        open={deleteOpen}
        onClose={closeDeleteDialog}
        title="Excluir sua conta?"
        description="Esta ação é permanente e remove seu perfil e todos os seus e-books."
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeDeleteDialog}
              disabled={deleting}
              className={buttonClass({ variant: 'secondary', size: 'md' })}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="delete-account-form"
              disabled={deleting || !deleteConfirmed}
              aria-busy={deleting || undefined}
              className={buttonClass({ variant: 'danger-solid', size: 'md' })}
            >
              {deleting ? (
                <Loader2 size={14} strokeWidth={2} aria-hidden="true" className="animate-spin" />
              ) : (
                <Trash2 size={14} strokeWidth={1.9} aria-hidden="true" />
              )}
              {deleting ? 'Excluindo…' : 'Excluir conta'}
            </button>
          </div>
        }
      >
        <form id="delete-account-form" noValidate onSubmit={handleDeleteAccount}>
          <div className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger/[0.04] px-3.5 py-3 text-[12px] leading-relaxed text-ink-600">
            <AlertCircle
              size={15}
              strokeWidth={1.9}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-danger"
            />
            <p>
              Todos os seus e-books, capítulos e preferências da conta serão removidos.
              Baixe ou exporte o que precisar antes de continuar.
            </p>
          </div>

          <div className="mt-4 space-y-1">
            <PasswordField
              id="delete-account-password"
              name="password"
              label="Senha da conta"
              placeholder="Digite sua senha"
              autoComplete="current-password"
              value={deletePassword}
              onChange={(event) => {
                setDeletePassword(event.target.value)
                if (deleteErrors.password) {
                  setDeleteErrors((current) => ({ ...current, password: undefined }))
                }
              }}
              error={deleteErrors.password}
            />

            <TextField
              id="delete-account-confirmation"
              name="confirmation"
              label="Confirmação"
              placeholder="EXCLUIR"
              autoComplete="off"
              spellCheck={false}
              value={deleteConfirmation}
              onChange={(event) => {
                setDeleteConfirmation(event.target.value)
                if (deleteErrors.confirmation) {
                  setDeleteErrors((current) => ({ ...current, confirmation: undefined }))
                }
              }}
              error={deleteErrors.confirmation}
              hint="Digite EXCLUIR para liberar o botão de exclusão."
            />
          </div>
        </form>
      </Dialog>
    </div>
  )
}
