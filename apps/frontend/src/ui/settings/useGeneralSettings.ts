import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult
} from '@tanstack/react-query'

import { FIRST_DAYS, type GeneralSettings } from '@/application/boards'
import { useBoardsApi } from '@/ui/boards/BoardsApiProvider'
import { keys } from '@/ui/queries/keys'

type FirstDay = GeneralSettings['firstDay']

// Where the browser kept the first day before the server did.
const DEVICE_KEY = 'twake-tasks:first-day'

function keptOnDevice(): FirstDay | undefined {
  try {
    const saved = localStorage.getItem(DEVICE_KEY)
    return FIRST_DAYS.find(day => String(day) === saved)
  } catch {
    return undefined
  }
}

function forgetDevice(): void {
  try {
    localStorage.removeItem(DEVICE_KEY)
  } catch {
    // Storage is blocked, so nothing was kept.
  }
}

export function useGeneralSettings(): UseQueryResult<GeneralSettings> {
  const api = useBoardsApi()
  return useQuery({
    queryKey: keys.generalSettings(),
    // A first day this browser kept goes to the server only when the server
    // holds none, so it never replaces a day picked on another device.
    queryFn: async () => {
      const { firstDay } = await api.generalSettings()
      const onDevice = firstDay === null ? keptOnDevice() : undefined
      const kept =
        onDevice === undefined
          ? { firstDay: firstDay ?? 1 }
          : await api.keepGeneralSettings({ firstDay: onDevice })
      forgetDevice()
      return kept
    }
  })
}

/** Monday until the settings are read, or when they cannot be. */
export const useFirstDay = (): FirstDay =>
  useGeneralSettings().data?.firstDay ?? 1

// Shown at once, and put back when the save fails. While a later save is on
// its way, an earlier one's answer would undo it, so only the last one lands.
export function useKeepGeneralSettings(): UseMutationResult<
  GeneralSettings,
  Error,
  GeneralSettings,
  { before: GeneralSettings | undefined }
> {
  const api = useBoardsApi()
  const queryClient = useQueryClient()
  const key = keys.generalSettings()
  const last = () => queryClient.isMutating({ mutationKey: key }) === 1
  return useMutation({
    mutationKey: key,
    // Forgotten before the save goes out, so that a load still in flight
    // cannot send this browser's old day after the person's pick.
    mutationFn: settings => {
      forgetDevice()
      return api.keepGeneralSettings(settings)
    },
    onMutate: async settings => {
      await queryClient.cancelQueries({ queryKey: key })
      const before = queryClient.getQueryData<GeneralSettings>(key)
      queryClient.setQueryData(key, settings)
      return { before }
    },
    onError: (_error, _settings, context) => {
      if (last()) queryClient.setQueryData(key, context?.before)
    },
    onSuccess: kept => {
      if (last()) queryClient.setQueryData(key, kept)
    }
  })
}
