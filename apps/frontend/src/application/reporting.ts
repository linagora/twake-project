export interface FeedbackWidget {
  /**
   * Opens the feedback form, unless it is already open, with the texts of the
   * form by Sentry's label name. It is removed once closed or sent.
   */
  open: (labels: Readonly<Record<string, string>>) => void
  /** Follows the light or dark theme of the app in the form. */
  setColorScheme: (scheme: 'light' | 'dark' | 'system') => void
}

export interface Reporting {
  /** Sends an error the app caught at the edge of a screen or of the root. */
  reportCrash: (error: unknown, componentStack: string | null) => void
  /** Sends where a response drifts from the contract: paths, never values. */
  reportApiMismatch: (response: string, paths: string[]) => void
  /** Null when feedback is not turned on. */
  feedback: FeedbackWidget | null
}

export const noReporting: Reporting = {
  reportCrash: () => undefined,
  reportApiMismatch: () => undefined,
  feedback: null
}
