/**
 * The site's dialogs (docs/DESIGN.md "Dialogs"): confirm, success, toast, the shared
 * dialog surface and the leave-reading guard. Client components import from here.
 */
export { confirmDialog, confirmThen, dialogs, successDialog, toast } from './store'
export type { ConfirmOptions, DialogIcon, DialogTone, SuccessAction, SuccessOptions, ToastTone } from './store'
export { DialogClose, DialogShell, dialogActions, dialogButton } from './DialogShell.client'
export { copyText } from './DialogHost.client'
export { useLeaveGuard } from './useLeaveGuard.client'
export { CardZoomButton } from './CardZoom.client'
export { guardedDestination, readingInProgress } from './leave'
