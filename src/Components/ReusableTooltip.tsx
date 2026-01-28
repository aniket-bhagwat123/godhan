import { Tooltip, TooltipContent, TooltipTrigger } from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';

interface ReusableTooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  className?: string;
}

export function ReusableTooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  className,
}: ReusableTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={className}>{children}</span>
      </TooltipTrigger>
      <TooltipContent className="bg-black text-white text-[12px] px-2 py-1 rounded" side={side} align={align}>
        Search using ( {content} )
      </TooltipContent>
    </Tooltip>
  );
}
