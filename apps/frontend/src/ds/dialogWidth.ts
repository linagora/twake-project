/**
 * The paper props of a dialog the designs draw at `width` px, over the 480
 * and 544 of twake-mui's small and medium. Doubled to win over their class,
 * and kept off a full screen paper, whose 100% would lose to it.
 */
export const dialogWidth = (width: number) =>
  ({
    paper: {
      sx: { '&&:not(.MuiDialog-paperFullScreen)': { maxWidth: width } }
    }
  }) as const
