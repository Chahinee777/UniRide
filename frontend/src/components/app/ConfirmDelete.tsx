import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  onConfirm: () => Promise<unknown>
}

/** Alert dialog: "Delete" runs DELETE and keeps the dialog open until the request settles. */
export function ConfirmDelete({ open, onOpenChange, title, description, onConfirm }: Props) {
  return (
    <GlassDialog alert open={open} onOpenChange={(next) => onOpenChange(next)}>
      <GlassDialogContent>
        <GlassDialogTitle>{title}</GlassDialogTitle>
        <GlassDialogDescription>{description}</GlassDialogDescription>
        <GlassDialogFooter>
          <GlassDialogClose>Cancel</GlassDialogClose>
          <GlassDialogClose variant="solid" className="bg-[#ff383c]!" action={() => onConfirm()}>
            Delete
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
