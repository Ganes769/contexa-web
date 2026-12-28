import { github } from '../home/ui'

/** Shown only when the deployment sets an address that someone actually reads. */
export const contactEmail: string | undefined = import.meta.env.VITE_CONTACT_EMAIL
export const issuesUrl = `${github}/issues`
