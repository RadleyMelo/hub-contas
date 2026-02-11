"use client";

const shortcuts = [
  { label: "Pix", icon: "⚡", color: "bg-green-100 text-green-700" },
  { label: "Cofrinhos", icon: "🐷", color: "bg-purple-100 text-purple-700" },
  { label: "Cartões", icon: "💳", color: "bg-blue-100 text-blue-700" },
  { label: "Boletos", icon: "📄", color: "bg-orange-100 text-orange-700" },
  { label: "Seguros", icon: "🛡️", color: "bg-teal-100 text-teal-700" },
  { label: "Empréstimos", icon: "🏦", color: "bg-red-100 text-red-700" },
];

export default function ShortcutCarousel() {
  return (
    <div className="px-4 pb-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-1">
          {shortcuts.map((item) => (
            <button
              key={item.label}
              className="flex flex-col items-center gap-1.5 min-w-[60px] group"
            >
              <div className={`w-12 h-12 rounded-full ${item.color} flex items-center justify-center text-lg group-hover:scale-105 transition`}>
                {item.icon}
              </div>
              <span className="text-[11px] text-gray-600 font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
