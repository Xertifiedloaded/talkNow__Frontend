import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-55 active:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-brand text-surface shadow-sm shadow-brand/20 hover:bg-brand-strong',
        secondary: 'border border-line bg-surface text-ink hover:border-brand/40 hover:bg-brand-soft/60',
        ghost: 'text-ink-soft hover:bg-brand-soft hover:text-ink',
        gold: 'bg-gold text-pine shadow-sm shadow-gold/30 hover:bg-gold/90',
        outlineLight: 'border border-surface/25 text-surface hover:border-surface/50 hover:bg-surface/10',
        danger: 'border border-danger/25 bg-surface text-danger hover:bg-danger/10',
        subtleDanger: 'text-danger hover:bg-danger/10',
      },
      size: {
        sm: 'h-9 gap-1.5 px-4 text-[13px] [&_svg]:size-4',
        md: 'h-11 px-5 text-sm [&_svg]:size-4',
        lg: 'h-12 px-6 text-[15px] [&_svg]:size-[18px]',
        icon: 'size-10 [&_svg]:size-[18px]',
        iconSm: 'size-9 [&_svg]:size-4',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

type ButtonProps = React.ComponentProps<'button'> & VariantProps<typeof buttonVariants>

export function Button({ className, variant, size, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
