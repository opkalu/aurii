import type { SVGProps } from 'react';

export interface AuriIconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  size?: number;
  label?: string;
}

export interface AuriNavIconProps extends AuriIconProps {
  active?: boolean;
}

interface IconShellProps extends AuriIconProps {
  children: React.ReactNode;
}

/** Shared 24x24 geometric wrapper ensuring uniform 1.75px stroke, round caps, and accessibility. */
export function IconShell({ size = 24, label, children, ...rest }: IconShellProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      {...rest}
    >
      {children}
    </svg>
  );
}
