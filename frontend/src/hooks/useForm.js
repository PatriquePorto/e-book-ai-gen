import { useCallback, useState } from 'react'

export default function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})

  const handleChange = useCallback(
    (name) => (event) => {
      const { type, checked, value } = event.target

      setValues((current) => ({
        ...current,
        [name]: type === 'checkbox' ? checked : value,
      }))

      setErrors((current) =>
        current[name] ? { ...current, [name]: undefined } : current,
      )
    },
    [],
  )

  const handleBlur = useCallback(
    (name) => () => {
      setErrors((current) => ({
        ...current,
        [name]: validate(values)[name],
      }))
    },
    [validate, values],
  )

  const validateAll = useCallback(() => {
    const nextErrors = validate(values)
    setErrors(nextErrors)
    return nextErrors
  }, [validate, values])

  return {
    values,
    errors,
    handleChange,
    handleBlur,
    validateAll,
  }
}
