import { Dialog } from './Dialog'

interface Props {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onClose }: Props) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p>{message}</p>
      <div className="dialog-actions">
        <button className="button" onClick={onClose}>Cancel</button>
        <button className="button danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Dialog>
  )
}
