export default function DashboardHeader({
  title,
  subtitle,
}) {
  return (
    <div className="mb-6 md:mb-8">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
        {title}
      </h1>

      {subtitle && (
        <p className="mt-2 text-gray-600 text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}