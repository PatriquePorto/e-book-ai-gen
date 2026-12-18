import { useCallback, useEffect, useState } from 'react'
import { getEbook } from '../lib/libraryStore'

const MISSING_ID_ERROR = 'Nenhum e-book foi selecionado.'

export default function useEbook(id) {
  const [ebook, setEbook] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({
    key: null,
    status: 'loading',
    error: '',
  })

  const requestKey = id ? `${id}:${reloadKey}` : ''

  useEffect(() => {
    if (!id) return undefined
    let active = true

    getEbook(id)
      .then((item) => {
        if (!active) return
        setEbook(item)
        setResult({ key: requestKey, status: 'ready', error: '' })
      })
      .catch((caught) => {
        if (!active) return
        setEbook(null)
        setResult({
          key: requestKey,
          status: 'error',
          error:
            caught instanceof Error
              ? caught.message
              : 'Tente novamente em alguns instantes.',
        })
      })

    return () => {
      active = false
    }
  }, [id, requestKey])

  const reload = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const stale = result.key !== requestKey
  const status = !id ? 'error' : stale ? 'loading' : result.status
  const error = !id ? MISSING_ID_ERROR : stale ? '' : result.error

  return { ebook, setEbook, status, error, reload }
}
