import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import './admin-drawer.css';

export default function AdminDrawer({
  open,
  onClose,
  className,
  side = 'right',
  children,
  ...props
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      data-side={side}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        'sanedu-admin-drawer fixed inset-y-0 m-0 h-dvh max-h-none w-full overflow-y-auto overscroll-contain bg-white p-0 text-[#0A1931] shadow-2xl',
        side === 'left'
          ? 'right-auto left-0 border-r'
          : 'right-0 left-auto border-l',
        'border-slate-200',
        className
      )}
      {...props}
    >
      {children}
    </dialog>
  );
}
