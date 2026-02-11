export default function ExtratoEmpty() {
    return (
        <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3 className="empty-title">Nenhum lançamento encontrado</h3>
            <p className="empty-description">
                Não há transações para exibir neste momento.
            </p>
        </div>
    );
}
