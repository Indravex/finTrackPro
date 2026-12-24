import React from 'react';

interface SummaryCardProps {
  title: string;
  amount: string;
  icon: React.ReactNode;
  subtitle: string;
  amountColor?: 'black' | 'green' | 'red';
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  amount,
  icon,
  subtitle,
  amountColor = 'black',
}) => {
  const amountColorClass = {
    black: 'text-slate-900',
    green: 'text-emerald-600',
    red: 'text-rose-600',
  }[amountColor];

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs text-slate-500 font-medium block mb-2">
            {title}
          </span>
          <div className={`text-2xl font-bold tracking-tight font-sans ${amountColorClass}`}>
            {amount}
          </div>
        </div>
        <div className="shrink-0">{icon}</div>
      </div>

      <div className="mt-4 text-xs text-slate-400 font-normal">
        {subtitle}
      </div>
    </div>
  );
};
