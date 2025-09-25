// ===== VARIÁVEIS GLOBAIS =====
let planilha = {
    orcamento: 0,
    gastosFixos: [],
    gastosVariaveis: [],
    historico: [],
    secaoAtual: 'orcamento'
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function () {
    console.log('Inicializando aplicação...');
    carregarDados();
    atualizarInterface();
    mostrarSecao('orcamento');
});

// ===== FUNÇÕES DE PERSISTÊNCIA =====
function salvarDados() {
    try {
        localStorage.setItem('planilhaGastos', JSON.stringify(planilha));
        console.log('Dados salvos com sucesso');
    } catch (error) {
        console.error('Erro ao salvar dados:', error);
        alert('Erro ao salvar dados. Verifique o espaço disponível no navegador.');
    }
}

function carregarDados() {
    try {
        const dadosSalvos = localStorage.getItem('planilhaGastos');
        if (dadosSalvos) {
            const dados = JSON.parse(dadosSalvos);
            planilha.orcamento = dados.orcamento || 0;
            planilha.gastosFixos = dados.gastosFixos || [];
            planilha.gastosVariaveis = dados.gastosVariaveis || [];
            planilha.historico = dados.historico || [];
            console.log('Dados carregados com sucesso');
        }
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        alert('Erro ao carregar dados salvos. Os dados podem estar corrompidos.');
    }
}

// ===== FUNÇÕES DE NAVEGAÇÃO =====
function mostrarSecao(secao) {
    console.log('Mostrando seção:', secao);

    // Esconde todas as seções
    document.querySelectorAll('[id^="secao-"]').forEach(el => {
        el.classList.add('d-none');
    });

    // Mostra a seção selecionada
    const secaoElement = document.getElementById(`secao-${secao}`);
    if (secaoElement) {
        secaoElement.classList.remove('d-none');
        planilha.secaoAtual = secao;
    } else {
        console.error('Seção não encontrada:', secao);
    }
}

// ===== FUNÇÕES DE ORÇAMENTO =====
function definirOrcamento(event) {
    event.preventDefault();
    console.log('Definindo orçamento...');

    const valor = document.getElementById('valor-orcamento').value;

    if (!valor || parseFloat(valor) <= 0) {
        alert('Por favor, insira um valor válido para o orçamento.');
        return;
    }

    planilha.orcamento = parseFloat(valor);
    salvarDados();
    atualizarInterface();
    document.getElementById('form-orcamento').reset();
    alert('Orçamento definido com sucesso!');
}

// ===== FUNÇÕES DE GASTOS =====
function adicionarGasto(event, tipo) {
    event.preventDefault();
    console.log('Adicionando gasto:', tipo);

    const nomeId = tipo === 'fixo' ? 'nome-fixo' : 'nome-variavel';
    const valorId = tipo === 'fixo' ? 'valor-fixo' : 'valor-variavel';

    const nome = document.getElementById(nomeId).value;
    const valor = document.getElementById(valorId).value;

    if (!nome.trim()) {
        alert('Por favor, insira um nome para o gasto.');
        return;
    }

    if (!valor || parseFloat(valor) <= 0) {
        alert('Por favor, insira um valor válido para o gasto.');
        return;
    }

    const gasto = {
        id: Date.now(),
        nome: nome.trim(),
        valor: parseFloat(valor),
        data: new Date().toISOString()
    };

    if (tipo === 'fixo') {
        planilha.gastosFixos.push(gasto);
    } else {
        planilha.gastosVariaveis.push(gasto);
    }

    salvarDados();
    atualizarInterface();
    document.getElementById(`form-gasto-${tipo}`).reset();
}

function confirmarRemocaoGasto(id, tipo, nome) {
    if (confirm(`Tem certeza que deseja remover "${nome}"?`)) {
        removerGasto(id, tipo);
    }
}

function removerGasto(id, tipo) {
    console.log('Removendo gasto:', id, tipo);

    if (tipo === 'fixo') {
        planilha.gastosFixos = planilha.gastosFixos.filter(gasto => gasto.id !== id);
    } else {
        planilha.gastosVariaveis = planilha.gastosVariaveis.filter(gasto => gasto.id !== id);
    }

    salvarDados();
    atualizarInterface();
}

function editarGastoModal(id, tipo) {
    const lista = tipo === 'fixo' ? planilha.gastosFixos : planilha.gastosVariaveis;
    const gasto = lista.find(g => g.id === id);

    if (!gasto) {
        alert('Gasto não encontrado.');
        return;
    }

    const novoNome = prompt('Novo nome:', gasto.nome);
    if (novoNome === null) return;

    const novoValor = prompt('Novo valor:', gasto.valor);
    if (novoValor === null) return;

    if (!novoNome.trim() || !novoValor || parseFloat(novoValor) <= 0) {
        alert('Por favor, insira valores válidos.');
        return;
    }

    gasto.nome = novoNome.trim();
    gasto.valor = parseFloat(novoValor);

    salvarDados();
    atualizarInterface();
}

// ===== FUNÇÕES DE CÁLCULO =====
function calcularTotais() {
    const totalFixos = planilha.gastosFixos.reduce((total, gasto) => total + gasto.valor, 0);
    const totalVariaveis = planilha.gastosVariaveis.reduce((total, gasto) => total + gasto.valor, 0);
    const totalGastos = totalFixos + totalVariaveis;
    const saldo = planilha.orcamento - totalGastos;
    const percentualGasto = planilha.orcamento > 0 ? (totalGastos / planilha.orcamento) * 100 : 0;

    return {
        totalFixos,
        totalVariaveis,
        totalGastos,
        saldo,
        percentualGasto
    };
}

// ===== FUNÇÕES DE INTERFACE =====
function atualizarInterface() {
    console.log('Atualizando interface...');
    atualizarResumo();
    atualizarProgressoOrcamento();
    atualizarListasGastos();
    atualizarHistorico();
}

function atualizarResumo() {
    const totais = calcularTotais();

    document.getElementById('resumo-orcamento').textContent = formatarMoeda(planilha.orcamento);
    document.getElementById('resumo-fixos').textContent = formatarMoeda(totais.totalFixos);
    document.getElementById('resumo-variaveis').textContent = formatarMoeda(totais.totalVariaveis);

    const saldoElement = document.getElementById('resumo-saldo');
    saldoElement.textContent = formatarMoeda(totais.saldo);
    saldoElement.className = `valor ${totais.saldo >= 0 ? 'valor-positivo' : 'valor-negativo'}`;
}

function atualizarProgressoOrcamento() {
    const totais = calcularTotais();
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const progressInfo = document.getElementById('progress-info');

    const percentual = Math.min(totais.percentualGasto, 100);
    progressBar.style.width = `${percentual}%`;
    progressText.textContent = `${percentual.toFixed(1)}%`;
    progressInfo.textContent = `Você gastou ${formatarMoeda(totais.totalGastos)} de ${formatarMoeda(planilha.orcamento)}`;

    // Atualiza aria-valuenow para acessibilidade
    const progressContainer = progressBar.parentElement;
    progressContainer.setAttribute('aria-valuenow', percentual.toFixed(1));
}

function atualizarListasGastos() {
    renderizarListaGastos('lista-gastos-fixos', planilha.gastosFixos, 'fixo');
    renderizarListaGastos('lista-gastos-variaveis', planilha.gastosVariaveis, 'variavel');
}

function renderizarListaGastos(containerId, gastos, tipo) {
    const container = document.getElementById(containerId);

    if (!container) {
        console.error('Container não encontrado:', containerId);
        return;
    }

    if (gastos.length === 0) {
        container.innerHTML = '<p class="text-center text-muted">Nenhum gasto cadastrado</p>';
        return;
    }

    container.innerHTML = gastos.map(gasto => `
                <div class="gasto-item" role="listitem">
                    <div class="gasto-info">
                        <div class="gasto-nome">${gasto.nome}</div>
                        <div class="gasto-categoria">${new Date(gasto.data).toLocaleDateString('pt-BR')}</div>
                    </div>
                    <div class="gasto-valor">${formatarMoeda(gasto.valor)}</div>
                    <div class="gasto-acoes">
                        <button class="btn btn-pequeno btn-secondary" onclick="editarGastoModal(${gasto.id}, '${tipo}')" aria-label="Editar ${gasto.nome}">
                            <i class="fas fa-edit" aria-hidden="true"></i>
                            <span class="d-none d-sm-inline">Editar</span>
                        </button>
                        <button class="btn btn-pequeno btn-danger" onclick="confirmarRemocaoGasto(${gasto.id}, '${tipo}', '${gasto.nome}')" aria-label="Remover ${gasto.nome}">
                            <i class="fas fa-trash" aria-hidden="true"></i>
                            <span class="d-none d-sm-inline">Excluir</span>
                        </button>
                    </div>
                </div>
            `).join('');
}

// ===== FUNÇÕES DE HISTÓRICO =====
function abrirModalFecharMes() {
    if (planilha.orcamento === 0) {
        alert('Defina um orçamento antes de fechar o mês.');
        return;
    }

    // Define o mês atual como padrão
    const agora = new Date();
    const mesAtual = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`;
    document.getElementById('data-fechamento').value = mesAtual;

    abrirModal('modal-fechar-mes');
}

function fecharMesComData(event) {
    event.preventDefault();

    const dataFechamento = document.getElementById('data-fechamento').value;
    if (!dataFechamento) {
        alert('Por favor, selecione uma data para o fechamento.');
        return;
    }

    const [ano, mes] = dataFechamento.split('-');
    const mesAno = `${ano}-${mes}`;

    // Verifica se já existe um registro para este mês
    const mesExistente = planilha.historico.find(h => h.mesAno === mesAno);
    if (mesExistente) {
        if (!confirm(`Já existe um registro para ${new Date(ano, mes - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}. Deseja sobrescrever?`)) {
            return;
        }
        // Remove o registro existente
        planilha.historico = planilha.historico.filter(h => h.mesAno !== mesAno);
    }

    const totais = calcularTotais();
    const dataObj = new Date(ano, mes - 1);
    const registroMes = {
        id: Date.now(),
        mesAno: mesAno,
        mes: dataObj.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
        orcamento: planilha.orcamento,
        gastosFixos: [...planilha.gastosFixos],
        gastosVariaveis: [...planilha.gastosVariaveis],
        totais: totais,
        dataFechamento: new Date().toISOString()
    };

    planilha.historico.unshift(registroMes);

    // Limpa gastos atuais
    planilha.gastosFixos = [];
    planilha.gastosVariaveis = [];

    salvarDados();
    atualizarInterface();
    fecharModal('modal-fechar-mes');

    alert(`Mês de ${registroMes.mes} fechado com sucesso!`);
}

function fecharMes() {
    if (planilha.orcamento === 0) {
        alert('Defina um orçamento antes de fechar o mês.');
        return;
    }

    const agora = new Date();
    const mesAno = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`;

    // Verifica se já existe um registro para este mês
    const mesExistente = planilha.historico.find(h => h.mesAno === mesAno);
    if (mesExistente) {
        if (!confirm('Já existe um registro para este mês. Deseja sobrescrever?')) {
            return;
        }
        // Remove o registro existente
        planilha.historico = planilha.historico.filter(h => h.mesAno !== mesAno);
    }

    const totais = calcularTotais();
    const registroMes = {
        id: Date.now(),
        mesAno: mesAno,
        mes: agora.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
        orcamento: planilha.orcamento,
        gastosFixos: [...planilha.gastosFixos],
        gastosVariaveis: [...planilha.gastosVariaveis],
        totais: totais,
        dataFechamento: agora.toISOString()
    };

    planilha.historico.unshift(registroMes);

    // Limpa gastos atuais
    planilha.gastosFixos = [];
    planilha.gastosVariaveis = [];

    salvarDados();
    atualizarInterface();

    alert(`Mês de ${registroMes.mes} fechado com sucesso!`);
}

function limparGastosAtuais() {
    if (confirm('Tem certeza que deseja limpar todos os gastos atuais?')) {
        planilha.gastosFixos = [];
        planilha.gastosVariaveis = [];
        salvarDados();
        atualizarInterface();
    }
}

function atualizarHistorico() {
    const container = document.getElementById('lista-historico');
    const filtroAno = document.getElementById('filtro-ano');

    if (!container || !filtroAno) return;

    // Atualiza opções do filtro de ano
    atualizarFiltroAno();

    // Filtra histórico por ano se selecionado
    let historicoFiltrado = planilha.historico;
    if (filtroAno.value) {
        historicoFiltrado = planilha.historico.filter(h => h.mesAno.startsWith(filtroAno.value));
    }

    if (historicoFiltrado.length === 0) {
        container.innerHTML = '<p class="text-center text-muted">Nenhum histórico encontrado</p>';
        return;
    }

    container.innerHTML = historicoFiltrado.map(registro => `
                <article class="historico-item" role="listitem">
                    <div class="historico-header">
                        <div class="historico-mes">${registro.mes}</div>
                        <div class="d-flex gap-sm">
                            <button class="btn btn-pequeno btn-primary" onclick="verDetalhesHistorico('${registro.id}')" aria-label="Ver detalhes de ${registro.mes}">
                                <i class="fas fa-eye" aria-hidden="true"></i>
                                Detalhes
                            </button>
                            <button class="btn btn-pequeno btn-secondary" onclick="editarHistorico('${registro.id}')" aria-label="Editar ${registro.mes}">
                                <i class="fas fa-edit" aria-hidden="true"></i>
                                Editar
                            </button>
                            <button class="btn btn-pequeno btn-danger" onclick="removerHistorico('${registro.id}', '${registro.mes}')" aria-label="Remover ${registro.mes}">
                                <i class="fas fa-trash" aria-hidden="true"></i>
                                Remover
                            </button>
                        </div>
                    </div>
                    <div class="historico-resumo">
                        <div class="historico-stat">
                            <div class="historico-stat-label">Orçamento</div>
                            <div class="historico-stat-valor valor-neutro">${formatarMoeda(registro.orcamento)}</div>
                        </div>
                        <div class="historico-stat">
                            <div class="historico-stat-label">Gastos Fixos</div>
                            <div class="historico-stat-valor valor-negativo">${formatarMoeda(registro.totais.totalFixos)}</div>
                        </div>
                        <div class="historico-stat">
                            <div class="historico-stat-label">Gastos Variáveis</div>
                            <div class="historico-stat-valor valor-negativo">${formatarMoeda(registro.totais.totalVariaveis)}</div>
                        </div>
                        <div class="historico-stat">
                            <div class="historico-stat-label">Saldo</div>
                            <div class="historico-stat-valor ${registro.totais.saldo >= 0 ? 'valor-positivo' : 'valor-negativo'}">${formatarMoeda(registro.totais.saldo)}</div>
                        </div>
                    </div>
                </article>
            `).join('');
}

function atualizarFiltroAno() {
    const select = document.getElementById('filtro-ano');
    if (!select) return;

    const anosUnicos = [...new Set(planilha.historico.map(h => h.mesAno.split('-')[0]))].sort((a, b) => b - a);

    const opcaoAtual = select.value;
    select.innerHTML = '<option value="">Todos os anos</option>';

    anosUnicos.forEach(ano => {
        const option = document.createElement('option');
        option.value = ano;
        option.textContent = ano;
        if (ano === opcaoAtual) option.selected = true;
        select.appendChild(option);
    });
}

function filtrarHistorico() {
    atualizarHistorico();
}

function verDetalhesHistorico(id) {
    const registro = planilha.historico.find(h => h.id == id);
    if (!registro) {
        alert('Registro não encontrado.');
        return;
    }

    const modal = document.getElementById('modal-historico');
    const content = document.getElementById('modal-historico-content');

    content.innerHTML = `
                <div class="mb-lg">
                    <h4>Resumo Financeiro</h4>
                    <div class="grid grid-2">
                        <div><strong>Orçamento:</strong> ${formatarMoeda(registro.orcamento)}</div>
                        <div><strong>Total Gastos:</strong> ${formatarMoeda(registro.totais.totalGastos)}</div>
                        <div><strong>Gastos Fixos:</strong> ${formatarMoeda(registro.totais.totalFixos)}</div>
                        <div><strong>Gastos Variáveis:</strong> ${formatarMoeda(registro.totais.totalVariaveis)}</div>
                        <div><strong>Saldo:</strong> <span class="${registro.totais.saldo >= 0 ? 'valor-positivo' : 'valor-negativo'}">${formatarMoeda(registro.totais.saldo)}</span></div>
                        <div><strong>% do Orçamento:</strong> ${registro.totais.percentualGasto.toFixed(1)}%</div>
                    </div>
                </div>
                
                ${registro.gastosFixos.length > 0 ? `
                    <div class="mb-lg">
                        <h4>Gastos Fixos</h4>
                        <div class="gastos-lista">
                            ${registro.gastosFixos.map(gasto => `
                                <div class="gasto-item">
                                    <div class="gasto-info">
                                        <div class="gasto-nome">${gasto.nome}</div>
                                    </div>
                                    <div class="gasto-valor">${formatarMoeda(gasto.valor)}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                ${registro.gastosVariaveis.length > 0 ? `
                    <div class="mb-lg">
                        <h4>Gastos Variáveis</h4>
                        <div class="gastos-lista">
                            ${registro.gastosVariaveis.map(gasto => `
                                <div class="gasto-item">
                                    <div class="gasto-info">
                                        <div class="gasto-nome">${gasto.nome}</div>
                                    </div>
                                    <div class="gasto-valor">${formatarMoeda(gasto.valor)}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            `;

    abrirModal('modal-historico');
}

function editarHistorico(id) {
    const registro = planilha.historico.find(h => h.id == id);
    if (!registro) {
        alert('Registro não encontrado.');
        return;
    }

    if (confirm(`Deseja restaurar os dados de ${registro.mes} para edição? Isso irá substituir os gastos atuais.`)) {
        planilha.orcamento = registro.orcamento;
        planilha.gastosFixos = [...registro.gastosFixos];
        planilha.gastosVariaveis = [...registro.gastosVariaveis];

        // Remove do histórico
        removerHistorico(id);

        atualizarInterface();
        mostrarSecao('gastos');

        alert(`Dados de ${registro.mes} restaurados para edição.`);
    }
}

function removerHistorico(id, mes) {
    if (mes && !confirm(`Tem certeza que deseja remover o registro de ${mes}?`)) {
        return;
    }

    planilha.historico = planilha.historico.filter(h => h.id != id);
    salvarDados();
    atualizarInterface();
}

// ===== FUNÇÕES DE IMPORTAÇÃO/EXPORTAÇÃO =====
function exportarDados() {
    const dados = {
        orcamento: planilha.orcamento,
        gastosFixos: planilha.gastosFixos,
        gastosVariaveis: planilha.gastosVariaveis,
        historico: planilha.historico,
        dataExportacao: new Date().toISOString(),
        versao: '1.0'
    };

    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planilha-gastos-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function importarDados() {
    document.getElementById('input-importar').click();
}

function processarImportacao(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const dados = JSON.parse(e.target.result);

            // Validação básica dos dados
            if (!dados || typeof dados !== 'object') {
                throw new Error('Formato de arquivo inválido');
            }

            // Restaura os dados
            planilha.orcamento = dados.orcamento || 0;
            planilha.gastosFixos = dados.gastosFixos || [];
            planilha.gastosVariaveis = dados.gastosVariaveis || [];
            planilha.historico = dados.historico || [];

            salvarDados();
            atualizarInterface();

            alert('Dados importados com sucesso!');
        } catch (error) {
            console.error('Erro ao importar:', error);
            alert('Erro ao importar dados: ' + error.message);
        }
    };
    reader.readAsText(file);

    // Limpa o input para permitir reimportação do mesmo arquivo
    event.target.value = '';
}

function resetarDados() {
    if (confirm('ATENÇÃO: Esta ação irá apagar TODOS os dados permanentemente. Tem certeza?')) {
        if (confirm('Última confirmação: Todos os dados serão perdidos. Continuar?')) {
            planilha.orcamento = 0;
            planilha.gastosFixos = [];
            planilha.gastosVariaveis = [];
            planilha.historico = [];

            localStorage.removeItem('planilhaGastos');
            atualizarInterface();

            alert('Todos os dados foram removidos.');
        }
    }
}

// ===== FUNÇÕES DE MODAL =====
function abrirModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');

        // Foca no primeiro elemento focável do modal
        const focusableElements = modal.querySelectorAll('button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        }
    }
}

function fecharModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
    }
}

// ===== FUNÇÕES UTILITÁRIAS =====
function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}

// ===== EVENT LISTENERS =====
// Fecha modal ao clicar fora
document.addEventListener('click', function (event) {
    if (event.target.classList.contains('modal')) {
        const modalId = event.target.id;
        fecharModal(modalId);
    }
});

// Fecha modal com ESC
document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        const modalAberto = document.querySelector('.modal.show');
        if (modalAberto) {
            fecharModal(modalAberto.id);
        }
    }
});

// ===== FUNÇÕES DE FEEDBACK =====
let avaliacaoSelecionada = 0;

function selecionarEstrela(rating) {
    avaliacaoSelecionada = rating;

    // Remove todas as classes ativas
    document.querySelectorAll('.estrela').forEach(estrela => {
        estrela.classList.remove('ativa');
    });

    // Adiciona classe ativa para as estrelas selecionadas
    for (let i = 1; i <= rating; i++) {
        const estrela = document.querySelector(`label[for="star${i}"]`);
        if (estrela) {
            estrela.classList.add('ativa');
        }
    }

    // Marca o radio button correspondente
    const radioButton = document.getElementById(`star${rating}`);
    if (radioButton) {
        radioButton.checked = true;
    }

    // Atualiza o texto de feedback
    const textos = {
        1: 'Precisa melhorar muito 😞',
        2: 'Pode melhorar 😐',
        3: 'Está ok 🙂',
        4: 'Muito bom! 😊',
        5: 'Excelente! 🤩'
    };

    document.getElementById('avaliacao-texto').textContent = textos[rating] || 'Clique nas estrelas para avaliar';
}

function enviarFeedback(event) {
    event.preventDefault();
    console.log('Enviando feedback...');

    // Coleta os dados do formulário
    const nome = document.getElementById('feedback-nome').value.trim();
    const email = document.getElementById('feedback-email').value.trim();
    const tipo = document.getElementById('feedback-tipo').value;
    const assunto = document.getElementById('feedback-assunto').value.trim();
    const mensagem = document.getElementById('feedback-mensagem').value.trim();

    // Validações
    if (!nome) {
        alert('Por favor, digite seu nome.');
        document.getElementById('feedback-nome').focus();
        return;
    }

    if (!email || !isValidEmail(email)) {
        alert('Por favor, digite um email válido.');
        document.getElementById('feedback-email').focus();
        return;
    }

    if (!tipo) {
        alert('Por favor, selecione o tipo de feedback.');
        document.getElementById('feedback-tipo').focus();
        return;
    }

    if (!assunto) {
        alert('Por favor, digite um assunto.');
        document.getElementById('feedback-assunto').focus();
        return;
    }

    if (!mensagem) {
        alert('Por favor, digite sua mensagem.');
        document.getElementById('feedback-mensagem').focus();
        return;
    }

    // Monta o corpo do email
    const tipoTexto = document.getElementById('feedback-tipo').selectedOptions[0].textContent;
    const avaliacaoTexto = avaliacaoSelecionada > 0 ? `${avaliacaoSelecionada} estrela${avaliacaoSelecionada > 1 ? 's' : ''}` : 'Não avaliado';

    const corpoEmail = `
FEEDBACK - PLANILHA DE GASTOS ONLINE

Nome: ${nome}
Email: ${email}
Tipo: ${tipoTexto}
Assunto: ${assunto}
Avaliação: ${avaliacaoTexto}

Mensagem:
${mensagem}

---
Enviado em: ${new Date().toLocaleString('pt-BR')}
            `.trim();

    // Cria o link mailto
    const mailtoLink = `mailto:stevanmoises67@gmail.com?subject=${encodeURIComponent(`[FEEDBACK] ${assunto}`)}&body=${encodeURIComponent(corpoEmail)}`;

    // Abre o cliente de email
    try {
        window.open(mailtoLink, '_blank');

        // Mostra o modal de sucesso
        abrirModal('modal-feedback-sucesso');

        // Limpa o formulário
        document.getElementById('form-feedback').reset();
        avaliacaoSelecionada = 0;

        // Remove classes ativas das estrelas
        document.querySelectorAll('.estrela').forEach(estrela => {
            estrela.classList.remove('ativa');
        });

        // Reseta o texto de avaliação
        document.getElementById('avaliacao-texto').textContent = 'Clique nas estrelas para avaliar';

    } catch (error) {
        console.error('Erro ao abrir cliente de email:', error);
        alert('Erro ao abrir o cliente de email. Por favor, envie manualmente para: stevanmoises@gmail.com');
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Log para debug
console.log('Script carregado com sucesso');