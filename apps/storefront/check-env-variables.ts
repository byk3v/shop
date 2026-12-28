interface EnvironmentVariable {
  key: string
  description: string
}

const requiredVariables: EnvironmentVariable[] = [
  {
    key: "NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY",
    description: "Medusa Publishable API Key",
  },
  {
    key: "NEXT_PUBLIC_MEDUSA_BACKEND_URL",
    description: "Medusa Backend URL",
  },
]

export default function checkEnvVariables(): void {
  const missingVariables = requiredVariables.filter(
    ({ key }) => !process.env[key]
  )

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing environment variables: ${missingVariables
        .map(({ key }) => key)
        .join(", ")}`
    )
  }
}