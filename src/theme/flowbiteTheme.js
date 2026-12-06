import { createTheme } from 'flowbite-react';

export const sahulatFlowbiteTheme = createTheme({
  button: {
    base: 'group relative flex items-center justify-center rounded-xl font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand/50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer',
    color: {
      default: 'bg-emerald-brand text-white hover:bg-emerald-deep border border-transparent shadow-sm',
      light: 'bg-white text-charcoal border border-warm-border hover:bg-ivory/60',
      alternative: 'bg-porcelain text-charcoal border border-warm-border hover:bg-ivory',
      purple: 'bg-heather text-white hover:bg-heather-light border border-transparent',
      failure: 'bg-red-700 text-white hover:bg-red-800 border border-transparent',
      success: 'bg-emerald-brand text-white hover:bg-emerald-deep border border-transparent',
    },
    size: {
      xs: 'px-2.5 py-1.5 text-xs',
      sm: 'px-3.5 py-2 text-xs',
      md: 'px-5 py-2.5 text-sm',
      lg: 'px-6 py-3 text-base',
    },
  },
  card: {
    root: {
      base: 'flex rounded-2xl border border-warm-border bg-white shadow-xs',
      children: 'flex h-full flex-col justify-between gap-4 p-6',
    },
  },
  badge: {
    root: {
      base: 'inline-flex items-center gap-1.5 font-medium whitespace-nowrap',
      color: {
        success: 'bg-emerald-soft text-emerald-brand border border-emerald-brand/20',
        purple: 'bg-heather-soft text-heather border border-heather/25',
        warning: 'bg-amber-50 text-amber-800 border border-amber-300/60',
        failure: 'bg-red-50 text-red-700 border border-red-200',
        info: 'bg-ivory text-charcoal border border-warm-border',
        gray: 'bg-porcelain text-stone-muted border border-warm-border',
      },
      size: {
        xs: 'px-2 py-0.5 text-xs rounded-md',
        sm: 'px-2.5 py-1 text-xs rounded-lg',
      },
    },
  },
  navbar: {
    root: {
      base: 'border-b border-warm-border bg-porcelain/95 backdrop-blur-md px-4 py-3 sm:px-6',
      inner: {
        base: 'mx-auto flex flex-wrap items-center justify-between max-w-7xl',
      },
    },
    link: {
      base: 'block py-2 px-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0',
      active: {
        on: 'text-emerald-brand font-semibold',
        off: 'text-stone-muted hover:text-charcoal',
      },
    },
  },
  modal: {
    content: {
      base: 'relative h-full w-full p-4 md:h-auto',
      inner: 'relative flex max-h-[90dvh] flex-col rounded-2xl bg-white border border-warm-border shadow-xl',
    },
    header: {
      base: 'flex items-start justify-between rounded-t-2xl border-b border-warm-border p-5',
      title: 'text-lg font-semibold text-charcoal font-display',
    },
    body: {
      base: 'flex-1 overflow-auto p-6',
    },
    footer: {
      base: 'flex items-center justify-end gap-3 rounded-b-2xl border-t border-warm-border p-5 bg-porcelain/60',
    },
  },
  drawer: {
    root: {
      base: 'fixed z-50 overflow-y-auto bg-white p-5 transition-transform border-warm-border shadow-2xl',
    },
  },
  table: {
    root: {
      base: 'w-full text-left text-sm text-charcoal',
      wrapper: 'relative overflow-x-auto rounded-xl border border-warm-border bg-white',
    },
    head: {
      base: 'bg-porcelain text-xs font-semibold text-stone-muted border-b border-warm-border',
      cell: {
        base: 'px-4 py-3.5 whitespace-nowrap',
      },
    },
    row: {
      base: 'border-b border-warm-border/70 last:border-b-0',
      hovered: 'hover:bg-porcelain/60 transition-colors',
    },
    body: {
      cell: {
        base: 'px-4 py-3.5 align-middle',
      },
    },
  },
  tabs: {
    tablist: {
      base: 'flex text-center border-b border-warm-border gap-2',
      tabitem: {
        base: 'flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none',
        variant: {
          underline: {
            active: {
              on: 'border-b-2 border-emerald-brand text-emerald-brand font-semibold',
              off: 'border-b-2 border-transparent text-stone-muted hover:text-charcoal hover:border-warm-border',
            },
          },
        },
      },
    },
  },
  alert: {
    base: 'flex flex-col gap-2 rounded-xl p-4 text-sm border',
    color: {
      success: 'bg-emerald-soft text-emerald-brand border-emerald-brand/25',
      failure: 'bg-red-50 text-red-800 border-red-200',
      warning: 'bg-amber-50 text-amber-900 border-amber-200',
      info: 'bg-heather-soft text-charcoal border-heather/30',
    },
  },
});
