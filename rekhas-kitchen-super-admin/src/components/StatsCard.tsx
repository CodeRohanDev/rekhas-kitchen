import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: 'amber' | 'green' | 'blue' | 'purple' | 'rose';
}

const colorClasses = {
  amber: {
    bg: 'bg-gradient-to-br from-amber-50 to-orange-50',
    icon: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white',
    border: 'border-amber-200',
  },
  green: {
    bg: 'bg-gradient-to-br from-emerald-50 to-teal-50',
    icon: 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white',
    border: 'border-emerald-200',
  },
  blue: {
    bg: 'bg-gradient-to-br from-sky-50 to-blue-50',
    icon: 'bg-gradient-to-br from-sky-400 to-blue-500 text-white',
    border: 'border-sky-200',
  },
  purple: {
    bg: 'bg-gradient-to-br from-violet-50 to-purple-50',
    icon: 'bg-gradient-to-br from-violet-400 to-purple-500 text-white',
    border: 'border-violet-200',
  },
  rose: {
    bg: 'bg-gradient-to-br from-rose-50 to-pink-50',
    icon: 'bg-gradient-to-br from-rose-400 to-pink-500 text-white',
    border: 'border-rose-200',
  },
};

export default function StatsCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendUp,
  color = 'amber' 
}: StatsCardProps) {
  const colors = colorClasses[color];
  
  return (
    <div className={`${colors.bg} rounded-2xl p-6 border ${colors.border} shadow-sm hover:shadow-md transition-all duration-200`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-stone-500 mb-1 font-medium">{title}</p>
          <p className="text-2xl font-bold text-stone-800">{value}</p>
          {trend && (
            <p className={`text-sm mt-2 flex items-center gap-1 font-medium ${trendUp ? 'text-emerald-600' : 'text-rose-600'}`}>
              <span className={`inline-block w-0 h-0 border-l-4 border-r-4 border-transparent ${trendUp ? 'border-b-4 border-b-emerald-600' : 'border-t-4 border-t-rose-600'}`} />
              {trend}
            </p>
          )}
        </div>
        <div className={`p-4 rounded-xl ${colors.icon} shadow-lg`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}
