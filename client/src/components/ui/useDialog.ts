// client/src/components/ui/useDialog.ts
// Shared logic for Modal and Drawer, built on the native <dialog> element.
// The browser gives us for free: focus trapping, Esc to close, focus returning
// to the button that opened it, and the page behind becoming inert.
import { useEffect, useRef, type MouseEvent, type SyntheticEvent } from 'react';

export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Close when the user clicks the dimmed backdrop (outside the panel)
  const onBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return {
    ref,
    // Esc fires "cancel"; we route it through onClose so React state stays in sync
    onCancel: (event: SyntheticEvent) => {
      event.preventDefault();
      onClose();
    },
    onClick: onBackdropClick,
  };
}
