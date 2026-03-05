import { config } from './config'

export function isAdmin(email: string): boolean {
  return config.adminEmails.includes(email)
}
