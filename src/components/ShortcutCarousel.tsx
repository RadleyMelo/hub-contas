"use client";

const shortcuts = [
  { label: "Pix", icon: "⚡", colorClass: "shortcut-icon-green" },
  { label: "Cofrinhos", icon: "🐷", colorClass: "shortcut-icon-purple" },
  { label: "Cartões", icon: "💳", colorClass: "shortcut-icon-blue" },
  { label: "Boletos", icon: "📄", colorClass: "shortcut-icon-orange" },
  { label: "Seguros", icon: "🛡️", colorClass: "shortcut-icon-teal" },
  { label: "Empréstimos", icon: "🏦", colorClass: "shortcut-icon-red" },
];

export default function ShortcutCarousel() {
  return (
    <div className="shortcuts-wrapper">
      <div className="shortcuts-card">
        <div className="shortcuts-list scrollbar-hide">
          {shortcuts.map((item) => (
            <button key={item.label} className="shortcut-btn">
              <div className={`shortcut-icon ${item.colorClass}`}>
                {item.icon}
              </div>
              <span className="shortcut-label">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
