import React from 'react';
import { PageHeader } from './editorial/PageHeader';

interface SubpageShellProps {
  title: string;
  eyebrow: string;
  intro?: string;
  onBack: () => void;
  children: React.ReactNode;
}

export const SubpageShell: React.FC<SubpageShellProps> = ({
  title,
  eyebrow,
  intro,
  onBack,
  children,
}) => {
  return (
    <div className="editorial-scope bg-[var(--white)] text-[var(--obsidian)] min-h-[70vh]">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        onBack={onBack}
      />
      <div>{children}</div>
    </div>
  );
};
