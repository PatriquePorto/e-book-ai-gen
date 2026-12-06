import { useCallback, useState } from 'react'

export default function useAuthSubmit({
  handleChange,
  validateAll,
  submit,
  onError,
}) {
  const [submitting, setSubmitting] = useState(false)

  const onFieldChange = useCallback(
    (name) => (event) => {
      handleChange(name)(event)
    },
    [handleChange],
  )

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault()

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
        await submit()
      } catch (error) {
        onError?.(error)
      } finally {
        setSubmitting(false)
      }
    },
    [onError, submit, validateAll],
  )

  return { submitting, onFieldChange, handleSubmit }
}
