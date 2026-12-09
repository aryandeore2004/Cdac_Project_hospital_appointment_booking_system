import * as Dialog from "@radix-ui/react-dialog";
import Button from "@/components/ui/Button";

// Accessible dialog (focus trap, Esc to close, scroll lock) built on Radix.
export default function Modal({ title, description, onClose, children }) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl">
          <Dialog.Title className="mb-1 text-lg font-semibold text-fg">{title}</Dialog.Title>
          {description ? (
            <Dialog.Description className="mb-4 text-sm text-muted">
              {description}
            </Dialog.Description>
          ) : (
            <Dialog.Description className="sr-only">{title}</Dialog.Description>
          )}
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ConfirmModal({
  title = "Are you sure?",
  message,
  confirmText = "Confirm",
  busy,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal title={title} description={message} onClose={onCancel}>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={busy}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}
