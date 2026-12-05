import { useCallback, useState } from 'react'

const REQUEST_DELAY = 900

export default function useAuthSubmit({
  handleChange,
  validateAll,
  successMessage,
  submit,
}) {
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)

  const onFieldChange = useCallback(
    (name) => (event) => {
      setNotice(null)
      handleChange(name)(event)
    },
    [handleChange],
  )

  const handleSubmit = useCallback(
    async (event) => {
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
        if (submit) {
          const result = await submit()
          if (result) setNotice(result)
        } else {
          await new Promise((resolve) => setTimeout(resolve, REQUEST_DELAY))
          setNotice({ tone: 'success', message: successMessage })
        }
      } catch (error) {
        setNotice({
          tone: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Não foi possível entrar.',
        })
      } finally {
        setSubmitting(false)
      }
    },
    [submit, successMessage, validateAll],
  )

  return { submitting, notice, setNotice, onFieldChange, handleSubmit }
}
