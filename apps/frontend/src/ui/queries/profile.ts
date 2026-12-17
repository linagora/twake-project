import { skipToken, useQuery } from '@tanstack/react-query'

import { keys } from '@/ui/queries/keys'
import { useSession } from '@/ui/session/SessionGate'

/**
 * The name the person gave their platform profile, as its bar shows it. The
 * SSO may give none.
 */
export function useProfileName(): string | null {
  const { sdk } = useSession()
  const { data } = useQuery({
    queryKey: keys.platformInstance(),
    queryFn: sdk ? () => sdk.getInstance() : skipToken,
    staleTime: Infinity
  })
  const name = data?.public_name?.trim()
  return name === undefined || name === '' ? null : name
}
