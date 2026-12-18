import { theme as twakeTheme } from '@linagora/twake-mui'
import type { ThemeOptions } from '@mui/material/styles'

import { PHONE_BOTTOM } from '@/ds/Toast'

const noFocusRipple = { defaultProps: { disableFocusRipple: true } }

// Forced colours drop backgrounds and shadows: the focus, the current page and
// the pressed toggle keep a line of their own.
const forcedColors = {
  '@media (forced-colors: active)': {
    ':focus-visible, .Mui-focusVisible': {
      outline: '3px solid Highlight',
      outlineOffset: '2px'
    },
    'a[aria-current="page"], [aria-pressed="true"]': {
      border: '2px solid CanvasText'
    },
    '.MuiChip-root, .MuiAvatar-root': { border: '1px solid CanvasText' }
  }
}

// A finger needs 44px: on a touch screen a smaller icon button or checkbox
// takes taps around it too, and keeps its size on the page.
const reach = 'min(0px, calc(50% - 22px))'
const fingerTargets = {
  '@media (pointer: coarse)': {
    '.MuiIconButton-root, .MuiToggleButton-root, .MuiCheckbox-root': {
      '&::after': {
        content: '""',
        position: 'absolute',
        top: reach,
        right: reach,
        bottom: reach,
        left: reach
      }
    }
  }
}

// The approved designs round every floating dialog by 12px and keep its
// content 24px from the sides; twake-mui's sizes set 6px and 32px from a class
// of their own, hence the extra weight. The sides weigh just one class more
// than twake-mui's, so that a dialog's own `&&` rules (SMALL_DIALOG) still win.
const floatingPaper =
  ':where(.MuiDialog-root .MuiDialog-paper:not(.MuiDialog-paperFullScreen))'
const roundDialogs = {
  '.MuiDialog-root .MuiDialog-paper.MuiPaper-root:not(.MuiDialog-paperFullScreen)':
    { borderRadius: 12 },
  // twake-mui pads a small paper below its lg breakpoint, which would add to
  // the 24 px of its content.
  '.MuiDialog-root .MuiDialog-paper.MuiPaper-root.small': { padding: 0 },
  [`${floatingPaper} > .MuiDialogContent-root.MuiDialogContent-root, ${floatingPaper} > form > .MuiDialogContent-root.MuiDialogContent-root`]:
    { paddingLeft: 24, paddingRight: 24 },
  [`${floatingPaper} > .MuiDialogActions-root.MuiDialogActions-root, ${floatingPaper} > form > .MuiDialogActions-root.MuiDialogActions-root`]:
    { marginLeft: 24, marginRight: 24 },
  // A plain title as `DialogHeader`'s: 20 px semibold, 24 px from the edges.
  [`${floatingPaper} > .MuiDialogTitle-root.MuiDialogTitle-root, ${floatingPaper} > form > .MuiDialogTitle-root.MuiDialogTitle-root`]:
    {
      padding: '24px 24px 8px',
      fontSize: 20,
      lineHeight: '28px',
      fontWeight: 600
    },
  // MUI drops the content's top padding under a title, but not past a form.
  [`${floatingPaper} > .MuiDialogTitle-root + form > .MuiDialogContent-root.MuiDialogContent-root`]:
    { paddingTop: 0 }
}

// On a phone the designs dock every floating dialog to the bottom of the
// screen as a sheet, with a grab handle above its title. Paper selectors weigh
// more than a dialog's own `&&` width (dialogWidth).
const sheetPaper =
  '.MuiDialog-root .MuiDialog-container > .MuiDialog-paper.MuiPaper-root.MuiPaper-root:not(.MuiDialog-paperFullScreen)'
const phoneSheets = {
  [twakeTheme.breakpoints.down('sm')]: {
    '.MuiDialog-root .MuiDialog-container': { alignItems: 'flex-end' },
    [sheetPaper]: {
      margin: 0,
      width: '100%',
      maxWidth: '100%',
      maxHeight: 'calc(100% - 96px)',
      borderRadius: '16px 16px 0 0',
      paddingBottom: PHONE_BOTTOM,
      boxShadow: '0 -4px 24px rgba(28,27,31,.16)',
      '&::before': {
        content: '""',
        display: 'block',
        flex: 'none',
        width: 32,
        height: 4,
        borderRadius: 100,
        margin: '8px auto 0',
        backgroundColor: 'rgba(66,66,68,.24)'
      }
    },
    [`:where([data-theme="dark"]) ${sheetPaper}::before`]: {
      backgroundColor: 'rgba(255,255,255,.28)'
    },
    [`${floatingPaper} > .MuiDialogTitle-root.MuiDialogTitle-root, ${floatingPaper} > form > .MuiDialogTitle-root.MuiDialogTitle-root`]:
      { paddingTop: 12 },
    // twake-mui stretches a small screen's actions over the row; the designs
    // keep them at the end, 44 px high.
    [`${floatingPaper} > .MuiDialogActions-root .MuiButton-root.MuiButton-root, ${floatingPaper} > form > .MuiDialogActions-root .MuiButton-root.MuiButton-root`]:
      { flex: 'none', minHeight: 44 }
  }
}

// The designs draw a field 44 px high; MUI's are 56. Its 14 px text sits on a
// 23 px line, so 10.5 px above and below. Small fields keep their 40.
const medium = ':not(.MuiInputBase-sizeSmall)'
const fieldHeights = {
  [`.MuiOutlinedInput-root${medium}:not(.MuiInputBase-multiline):not(.MuiAutocomplete-inputRoot) .MuiOutlinedInput-input`]:
    { paddingTop: 10.5, paddingBottom: 10.5 },
  [`.MuiOutlinedInput-root.MuiInputBase-multiline${medium}`]: {
    paddingTop: 10.5,
    paddingBottom: 10.5
  },
  [`.MuiAutocomplete-root .MuiOutlinedInput-root.MuiAutocomplete-inputRoot${medium}`]:
    { paddingTop: 3, paddingBottom: 3 },
  '.MuiInputLabel-outlined:not(.MuiInputLabel-sizeSmall):not(.MuiInputLabel-shrink)':
    { transform: 'translate(14px, 11px) scale(1)' },
  // Upright and 12 px; twake-mui's are italic and 14 px.
  '.MuiFormHelperText-root.MuiFormHelperText-root': {
    fontStyle: 'normal',
    fontSize: 12,
    lineHeight: '16px',
    marginTop: 4
  }
}

// The designs mark a select's chosen option grey, not blue.
const greySelection = {
  '.MuiMenuItem-root.Mui-selected.Mui-selected': {
    backgroundColor: 'rgba(29,29,31,.08)'
  },
  ':where([data-theme="dark"]) .MuiMenuItem-root.Mui-selected.Mui-selected': {
    backgroundColor: 'rgba(255,255,255,.16)'
  }
}

const offSwitch = '.MuiSwitch-switchBase:not(.Mui-checked):not(.Mui-disabled)'
const switchColors = {
  [`${offSwitch} + .MuiSwitch-track`]: { backgroundColor: '#E1E3E6' },
  [`:where([data-theme="dark"]) ${offSwitch} + .MuiSwitch-track`]: {
    backgroundColor: 'rgba(255,255,255,.16)',
    opacity: 1
  },
  ':where([data-theme="dark"]) .MuiSwitch-switchBase:not(.Mui-disabled) .switchThumb':
    { backgroundColor: '#4E5052' }
}

const switchSize = {
  '.MuiSwitch-root.MuiSwitch-sizeMedium': { padding: '8px 1px' },
  '.MuiSwitch-sizeMedium .MuiSwitch-track': { width: 40, height: 24 },
  '.MuiSwitch-sizeMedium .MuiSwitch-switchBase': { top: 6, left: 6 },
  '.MuiSwitch-sizeMedium .MuiSwitch-switchBase.Mui-checked': {
    transform: 'translateX(16px)'
  },
  '.MuiSwitch-sizeMedium .MuiSwitch-switchBase .switchThumb': {
    width: 18,
    height: 18
  }
}

const selectMenuPaper = {
  '.MuiPaper-root.selectMenu': { marginTop: 8, borderRadius: 12 }
}

// A phone's secondary text at the TwakeProject frames' 0.64, as the other
// Workplace apps; it reads at 3.6:1 on white, where wider screens keep 4.5:1.
const phoneSecondaryText = {
  ':root[data-theme="light"]:not([data-contrast="high"])': {
    [twakeTheme.breakpoints.down('sm')]: {
      '--twake-palette-text-secondary': 'rgba(66, 66, 68, 0.64)'
    }
  }
}

const baseline = {
  ...phoneSecondaryText,
  ...selectMenuPaper,
  ...forcedColors,
  ...fingerTargets,
  ...roundDialogs,
  ...phoneSheets,
  ...fieldHeights,
  ...greySelection,
  ...switchColors,
  ...switchSize
}

// The ring is set on ButtonBase alone: a function override on MenuItem, Tab
// or ListItemButton would replace twake-mui's own instead of merging with it.
const ringOnButtons: NonNullable<ThemeOptions['components']>['MuiButtonBase'] =
  {
    styleOverrides: {
      root: ({ theme }) => ({
        '&.Mui-focusVisible': {
          outline: `2px solid ${theme.vars.palette.primary.main}`,
          outlineOffset: 2,
          // In a menu or a tab strip, a ring outside the box would be cut.
          '&.MuiMenuItem-root, &.MuiListItemButton-root, &.MuiTab-root': {
            outlineOffset: -2
          }
        }
      })
    }
  }

// The designs open a select's options under its field, not over it. A caller's
// own MenuProps replace these whole, so they spread them.
export const selectMenu = {
  anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
  transformOrigin: { vertical: 'top', horizontal: 'left' },
  slotProps: { paper: { className: 'selectMenu' } }
} as const

// A select's chevron in the secondary text colour. Set from the root: an
// `icon` override would replace the whole of twake-mui's, which places it.
const secondaryChevron: NonNullable<ThemeOptions['components']>['MuiSelect'] = {
  defaultProps: { MenuProps: selectMenu },
  styleOverrides: {
    root: ({ theme }) => ({
      '& .MuiSelect-icon:not(.Mui-disabled), & .MuiNativeSelect-icon:not(.Mui-disabled)':
        { color: theme.vars.palette.text.secondary }
    })
  }
}

// The approved designs set running text and captions in Inter regular;
// twake-mui's are medium.
const typography: ThemeOptions['typography'] = {
  body2: { fontWeight: 400 },
  caption: { fontWeight: 400 }
}

// A `root` override replaces the whole of twake-mui's (a field's hover, focus
// and error borders), so twake-mui's is called and extended.
const extendRoot =
  (twakeRoot: unknown, extra: object) =>
  (props: object): object => ({
    ...(typeof twakeRoot === 'function'
      ? (twakeRoot as (props: object) => object)(props)
      : (twakeRoot as object | undefined)),
    ...extra
  })

// The designs round every outlined field 8 px; twake-mui rounds them 4 px.
const roundFields: NonNullable<ThemeOptions['components']>['MuiOutlinedInput'] =
  {
    styleOverrides: {
      root: extendRoot(
        twakeTheme.components?.MuiOutlinedInput?.styleOverrides?.root,
        { borderRadius: 8 }
      )
    }
  }

// twake-mui rounds an autocomplete's field from the autocomplete, over the
// field's own radius.
const roundAutocompletes: NonNullable<
  ThemeOptions['components']
>['MuiAutocomplete'] = {
  styleOverrides: {
    root: extendRoot(
      twakeTheme.components?.MuiAutocomplete?.styleOverrides?.root,
      {
        '&& .MuiOutlinedInput-root, && .MuiOutlinedInput-root fieldset.MuiOutlinedInput-notchedOutline':
          { borderRadius: 8 }
      }
    )
  }
}

const components: ThemeOptions['components'] = {
  MuiCssBaseline: { styleOverrides: baseline },
  MuiButtonBase: ringOnButtons,
  MuiButton: noFocusRipple,
  MuiIconButton: noFocusRipple,
  MuiToggleButton: noFocusRipple,
  MuiCheckbox: noFocusRipple,
  MuiSelect: secondaryChevron,
  MuiOutlinedInput: roundFields,
  MuiAutocomplete: roundAutocompletes
}

// One focus ring for every control in place of MUI's faint focus ripple, and
// a secondary text that reads at 4.5:1 on white and on the grey columns.
export const accessibleTheme: ThemeOptions = {
  colorSchemes: {
    light: {
      // twake-css Grey 900 at 0.75 instead of 0.64
      palette: { text: { secondary: 'rgba(66, 66, 68, 0.75)' } }
    },
    // twake-mui builds it from the light scheme above
    contrast: {}
  },
  typography,
  components
}

const scheme = (colors: {
  text: string
  secondary: string
  primary: string
  onPrimary: string
  error: string
  success: string
  warning: string
  info: string
  border: string
}) => ({
  text: { primary: colors.text, secondary: colors.secondary },
  primary: {
    main: colors.primary,
    dark: colors.primary,
    contrastText: colors.onPrimary
  },
  error: { main: colors.error, dark: colors.error },
  success: { main: colors.success, dark: colors.success },
  warning: { main: colors.warning, dark: colors.warning },
  info: { main: colors.info, dark: colors.info },
  border: { main: colors.border },
  divider: colors.border
})

// Every text at 4.5:1 or more and every boundary at 3:1 or more, on white and
// on the grey columns, or on #121212 in the dark scheme.
export const highContrastTheme: ThemeOptions = {
  colorSchemes: {
    light: {
      palette: scheme({
        text: '#1B1B1F',
        secondary: '#3D3D42',
        primary: '#0047A3',
        onPrimary: '#FFFFFF',
        error: '#B00020',
        success: '#1B6B2F',
        warning: '#7A4100',
        info: '#005A8C',
        border: '#595959'
      })
    },
    dark: {
      palette: {
        ...scheme({
          text: '#FFFFFF',
          secondary: '#D6D6D6',
          primary: '#8CB4FF',
          onPrimary: '#121212',
          error: '#FF8A8A',
          success: '#8FD19E',
          warning: '#FFC870',
          info: '#8AD4FF',
          border: '#A0A0A0'
        }),
        background: { default: '#121212', paper: '#121212' }
      }
    },
    contrast: {}
  },
  typography,
  components: {
    ...components,
    MuiCssBaseline: {
      styleOverrides: {
        ...baseline,
        // Over every ring the components draw, whatever their own colour and
        // width; one turned off stays off.
        ':focus-visible, .Mui-focusVisible': {
          outlineWidth: '3px !important',
          outlineColor: 'var(--twake-palette-text-primary) !important'
        }
      }
    },
    MuiButtonBase: { ...ringOnButtons, defaultProps: { disableRipple: true } },
    MuiLink: { defaultProps: { underline: 'always' } }
  }
}
