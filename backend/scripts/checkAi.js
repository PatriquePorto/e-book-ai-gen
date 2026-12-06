// config/ai loads dotenv before resolving the provider.
const { AIError, sendPrompt } = require('../config/ai')
const { resolveAiConfig } = require('../config/aiProvider')

async function main() {
  const config = resolveAiConfig()

  console.log(`Provider: ${config.provider}`)
  console.log(`Model:    ${config.model}`)
  console.log(`Endpoint: ${config.baseUrl}`)
  console.log(
    `Key:      ${
      config.apiKey ? 'configured' : `missing (${config.apiKeyEnv})`
    }`,
  )

  if (!config.apiKey) {
    console.error(
      `\nAdd ${config.apiKeyEnv} to backend/.env and run this command again.`,
    )
    process.exitCode = 1
    return
  }

  const startedAt = Date.now()
  const text = await sendPrompt({
    input: 'Responda apenas com a palavra OK.',
    maxOutputTokens: 512,
    temperature: 0,
    label: 'connectivity check',
  })

  console.log(
    `\nResponse (${Date.now() - startedAt} ms): ${text.trim().slice(0, 120)}`,
  )
}

main().catch((error) => {
  console.error(
    `\nAI check failed [${error?.code || 'UNKNOWN'}]: ${error?.message}`,
  )
  if (error instanceof AIError && error.statusCode) {
    console.error(`HTTP status: ${error.statusCode}`)
  }
  process.exitCode = 1
})
