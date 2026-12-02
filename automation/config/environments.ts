const app = 'angelux'

export type EnvName = 'local' | 'n2a' | 'prod'

export interface Environment {
  name: EnvName
  web: string
  api: string
  readonly: boolean
}

export const environments: Record<EnvName, Omit<Environment, 'name'>> = {
  local: { web: 'http://localhost:5173', api: 'http://localhost:5173/api', readonly: false },
  n2a: { web: `https://n2a.${app}.io`, api: `https://n2a.${app}.io/api`, readonly: false },
  prod: { web: `https://${app}.io`, api: `https://${app}.io/api`, readonly: true },
}

export function resolveEnv(name: string | undefined = process.env.TARGET_ENV): Environment {
  const key = name || 'local'
  if (!Object.hasOwn(environments, key)) {
    throw new Error(
      `Unknown TARGET_ENV "${key}". Use one of: ${Object.keys(environments).join(', ')}`,
    )
  }
  return { name: key as EnvName, ...environments[key as EnvName] }
}
