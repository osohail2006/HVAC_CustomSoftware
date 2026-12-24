import Link from "next/link";
import type { ReactNode } from "react";

type Props = { eyebrow: string; title: string; subtitle: string; action?: { label: string; href: string }; children?: ReactNode };
export default function PageHeader({ eyebrow, title, subtitle, action, children }: Props) {
  return (
    <div className="hd">
      <div>
        <div className="eb">{eyebrow}</div>
        <h1>{title}</h1>
        <p className="sub">{subtitle}</p>
      </div>
      <div className="hd-actions">
        {children}
        {action && <Link className="btn" href={action.href}>{action.label}</Link>}
      </div>
    </div>
  );
}
