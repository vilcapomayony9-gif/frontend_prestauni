interface Props {
  title: string;
  value: number | string;
  change: string;
  negative?: boolean;
}

export default function StatCard({ title, value, change, negative }: Props) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 transition hover:shadow-sm">

      {/* Title */}
      <p className="text-sm text-gray-500 mb-2 text-center">
        {title}
      </p>

      {/* Value */}
      <div className="flex items-end justify-between">

        <h2 className="text-2xl font-semibold text-gray-800 tracking-tight ">
          {value}
        </h2>

        {/* Change badge */}
        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full
          ${change < "0%"
              ? "bg-rose-50 text-rose-600"
              : "bg-emerald-50 text-emerald-600"
            }`}
        >
          {change}
        </span>

      </div>
    </div>
  );
}
