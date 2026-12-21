const env = import.meta.env || {}
const configuredBaseUrl = env.VITE_API_BASE_URL

export const api_base_url = (
  configuredBaseUrl !== undefined
    ? configuredBaseUrl
    : 'http://localhost:3000'
).replace(/\/+$/, '')
