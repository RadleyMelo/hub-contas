"use client";

export default function BalanceCards() {
  return (
    <div className="balance-grid">
      <div className="balance-card">
        <div className="balance-card-header">
          <div className="balance-icon balance-icon-purple">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#7c3aed" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="balance-label">Cofrinhos</span>
        </div>
        <p className="balance-value">R$ 4.230,00</p>
        <p className="balance-sub balance-sub-green">+R$ 350,00 este mês</p>
      </div>

      <div className="balance-card">
        <div className="balance-card-header">
          <div className="balance-icon balance-icon-blue">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#2563eb" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <span className="balance-label">Open Finance</span>
        </div>
        <p className="balance-value">R$ 12.850,40</p>
        <p className="balance-sub balance-sub-gray">3 contas conectadas</p>
      </div>
    </div>
  );
}
