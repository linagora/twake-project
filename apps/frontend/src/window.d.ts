export {}

declare global {
  interface Window {
    SSO_BASE_URL?: string
    SSO_CLIENT_ID?: string
    SSO_SCOPE?: string
    SSO_REDIRECT_URI?: string
    SSO_POST_LOGOUT_REDIRECT?: string
    /** Turns error reporting on. */
    SENTRY_DSN?: string
    SENTRY_ENVIRONMENT?: string
    /** "true" offers the feedback button, once SENTRY_DSN is set. */
    SENTRY_FEEDBACK_ENABLED?: string
    /** "true" offers the Twake Drive picker in the rich text toolbar. */
    DRIVE_PICKER_ENABLED?: string
    /** The backend's SEARCH_MIN_LENGTH. */
    SEARCH_MIN_LENGTH?: string
    /** The TwakeSpaces the embedded view talks to, space separated. */
    TWAKE_SPACE_ORIGIN?: string
    /** The Twake Phone whose calls ring in the platform top bar. */
    TWAKE_PHONE_URL?: string
  }
}
