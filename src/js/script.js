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
        mostrarErro('Erro ao Salvar', 'Não foi possível salvar os dados.<br><br>Verifique o espaço disponível no navegador ou tente fazer um backup dos dados.');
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
        mostrarErro('Erro ao Carregar', 'Erro ao carregar dados salvos.<br><br>Os dados podem estar corrompidos. Você pode tentar importar um backup ou começar do zero.');
    }
}

// ===== FUNÇÕES DE NAVEGAÇÃO =====
function mostrarSecao(secao) {
    console.log('Mostrando seção:', secao);

    // Remove classe ativa de todas as abas
    document.querySelectorAll('.aba-menu').forEach(tab => {
        tab.classList.remove('ativa');
    });

    // Adiciona classe ativa na aba selecionada
    const tabAtiva = document.querySelector(`[onclick="mostrarSecao('${secao}')"]`);
    if (tabAtiva) {
        tabAtiva.classList.add('ativa');
    }

    // Esconde todas as seções
    document.querySelectorAll('[id^="secao-"]').forEach(el => {
        el.classList.add('oculto');
    });

    // Mostra a seção selecionada
    const secaoElement = document.getElementById(`secao-${secao}`);
    if (secaoElement) {
        secaoElement.classList.remove('oculto');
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
        mostrarErro('Valor Inválido', 'Por favor, insira um valor válido para o orçamento.');
        return;
    }

    planilha.orcamento = parseFloat(valor);
    salvarDados();
    atualizarInterface();
    document.getElementById('formulario-orcamento').reset();
    mostrarSucesso('Orçamento Definido!', 'Seu orçamento foi definido com sucesso! 💰', 'fas fa-piggy-bank');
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
        mostrarErro('Campo Obrigatório', 'Por favor, insira um nome para o gasto.');
        return;
    }

    if (!valor || parseFloat(valor) <= 0) {
        mostrarErro('Valor Inválido', 'Por favor, insira um valor válido para o gasto.');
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
    document.getElementById(`formulario-gasto-${tipo}`).reset();

    const tipoTexto = tipo === 'fixo' ? 'Fixo' : 'Variável';
    mostrarSucesso(`Gasto ${tipoTexto} Adicionado!`, `"${nome}" foi adicionado com sucesso! 📝`, 'fas fa-plus-circle');
}

function confirmarRemocaoGasto(id, tipo, nome) {
    mostrarConfirmacao(
        'Remover Gasto',
        `Tem certeza que deseja remover "<strong>${nome}</strong>"?<br><br>Esta ação não pode ser desfeita.`,
        () => removerGasto(id, tipo),
        'fas fa-trash'
    );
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
        mostrarErro('Gasto Não Encontrado', 'O gasto selecionado não foi encontrado.');
        return;
    }

    mostrarDuploPrompt(gasto.nome, gasto.valor, (novoNome, novoValor) => {
        gasto.nome = novoNome;
        gasto.valor = novoValor;

        salvarDados();
        atualizarInterface();

        const tipoTexto = tipo === 'fixo' ? 'Fixo' : 'Variável';
        mostrarSucesso(`Gasto ${tipoTexto} Editado!`, `"${novoNome}" foi atualizado com sucesso! ✏️`, 'fas fa-edit');
    });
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
    saldoElement.className = `valor-monetario ${totais.saldo >= 0 ? 'valor-positivo' : 'valor-negativo'}`;
}

function atualizarProgressoOrcamento() {
    const totais = calcularTotais();
    const barraProgresso = document.getElementById('barra-progresso');
    const textoProgresso = document.getElementById('texto-progresso');
    const infoProgresso = document.getElementById('info-progresso');

    const percentual = Math.min(totais.percentualGasto, 100);
    barraProgresso.style.width = `${percentual}%`;
    textoProgresso.textContent = `${percentual.toFixed(1)}%`;
    infoProgresso.textContent = `Você gastou ${formatarMoeda(totais.totalGastos)} de ${formatarMoeda(planilha.orcamento)}`;

    // Atualiza aria-valuenow para acessibilidade
    const containerProgresso = barraProgresso.parentElement;
    containerProgresso.setAttribute('aria-valuenow', percentual.toFixed(1));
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
        container.innerHTML = '<p class="texto-centro texto-muted">Nenhum gasto cadastrado</p>';
        return;
    }

    container.innerHTML = gastos.map(gasto => `
                <div class="item-despesa" role="listitem">
                    <div class="informacoes-despesa">
                        <div class="nome-despesa">${gasto.nome}</div>
                        <div class="categoria-despesa">${new Date(gasto.data).toLocaleDateString('pt-BR')}</div>
                    </div>
                    <div class="valor-despesa">${formatarMoeda(gasto.valor)}</div>
                    <div class="container-acoes-despesa">
                        <button class="botao-acao botao-compacto botao-secundario" onclick="editarGastoModal(${gasto.id}, '${tipo}')" aria-label="Editar ${gasto.nome}">
                            <i class="fas fa-edit" aria-hidden="true"></i>
                            <span class="oculto bloco-sm">Editar</span>
                        </button>
                        <button class="botao-acao botao-compacto botao-perigo" onclick="confirmarRemocaoGasto(${gasto.id}, '${tipo}', '${gasto.nome}')" aria-label="Remover ${gasto.nome}">
                            <i class="fas fa-trash" aria-hidden="true"></i>
                            <span class="oculto bloco-sm">Excluir</span>
                        </button>
                    </div>
                </div>
            `).join('');
}

// ===== FUNÇÕES DE HISTÓRICO =====
function abrirModalFecharMes() {
    if (planilha.orcamento === 0) {
        mostrarErro('Orçamento Não Definido', 'Defina um orçamento antes de fechar o mês.');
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
        mostrarErro('Data Obrigatória', 'Por favor, selecione uma data para o fechamento.');
        return;
    }

    const [ano, mes] = dataFechamento.split('-');
    const mesAno = `${ano}-${mes}`;

    // Verifica se já existe um registro para este mês
    const mesExistente = planilha.historico.find(h => h.mesAno === mesAno);
    if (mesExistente) {
        const nomeDoMes = new Date(ano, mes - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        mostrarConfirmacao(
            'Mês Já Existe',
            `Já existe um registro para <strong>${nomeDoMes}</strong>.<br><br>Deseja sobrescrever os dados existentes?`,
            () => {
                // Remove o registro existente
                planilha.historico = planilha.historico.filter(h => h.mesAno !== mesAno);
                executarFechamentoMes(ano, mes);
            },
            'fas fa-exclamation-triangle'
        );
        return;
    }

    executarFechamentoMes(ano, mes);
}

function executarFechamentoMes(ano, mes) {
    const totais = calcularTotais();
    const dataObj = new Date(ano, mes - 1);
    const registroMes = {
        id: Date.now(),
        mesAno: `${ano}-${mes}`,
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

    mostrarSucesso('Mês Fechado!', `Mês de <strong>${registroMes.mes}</strong> foi fechado com sucesso! 📅`, 'fas fa-calendar-check');
}

function limparGastosAtuais() {
    mostrarConfirmacao(
        'Limpar Gastos Atuais',
        'Tem certeza que deseja limpar <strong>todos os gastos atuais</strong>?<br><br>Esta ação não pode ser desfeita.',
        () => {
            planilha.gastosFixos = [];
            planilha.gastosVariaveis = [];
            salvarDados();
            atualizarInterface();
            mostrarSucesso('Gastos Limpos!', 'Todos os gastos atuais foram removidos! 🧹', 'fas fa-broom');
        },
        'fas fa-broom'
    );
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
        container.innerHTML = '<p class="texto-centro texto-muted">Nenhum histórico encontrado</p>';
        return;
    }

    container.innerHTML = historicoFiltrado.map(registro => `
                <article class="item-historico" role="listitem">
                    <div class="cabecalho-historico">
                        <div class="mes-historico">${registro.mes}</div>
                        <div class="acoes-historico">
                            <button class="botao-acao botao-compacto botao-principal" onclick="verDetalhesHistorico('${registro.id}')" aria-label="Ver detalhes de ${registro.mes}">
                                <i class="fas fa-eye" aria-hidden="true"></i>
                                <span>Detalhes</span>
                            </button>
                            <button class="botao-acao botao-compacto botao-secundario" onclick="editarHistorico('${registro.id}')" aria-label="Editar ${registro.mes}">
                                <i class="fas fa-edit" aria-hidden="true"></i>
                                <span>Editar</span>
                            </button>
                            <button class="botao-acao botao-compacto botao-perigo" onclick="removerHistorico('${registro.id}', '${registro.mes}')" aria-label="Remover ${registro.mes}">
                                <i class="fas fa-trash" aria-hidden="true"></i>
                                <span>Remover</span>
                            </button>
                        </div>
                    </div>
                    <div class="resumo-historico">
                        <div class="estatistica-historico">
                            <div class="rotulo-estatistica-historico">Orçamento</div>
                            <div class="valor-estatistica-historico valor-neutro">${formatarMoeda(registro.orcamento)}</div>
                        </div>
                        <div class="estatistica-historico">
                            <div class="rotulo-estatistica-historico">Gastos Fixos</div>
                            <div class="valor-estatistica-historico valor-negativo">${formatarMoeda(registro.totais.totalFixos)}</div>
                        </div>
                        <div class="estatistica-historico">
                            <div class="rotulo-estatistica-historico">Gastos Variáveis</div>
                            <div class="valor-estatistica-historico valor-negativo">${formatarMoeda(registro.totais.totalVariaveis)}</div>
                        </div>
                        <div class="estatistica-historico">
                            <div class="rotulo-estatistica-historico">Saldo</div>
                            <div class="valor-estatistica-historico ${registro.totais.saldo >= 0 ? 'valor-positivo' : 'valor-negativo'}">${formatarMoeda(registro.totais.saldo)}</div>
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
        mostrarErro('Registro Não Encontrado', 'O registro selecionado não foi encontrado.');
        return;
    }

    const modal = document.getElementById('modal-historico');
    const content = document.getElementById('conteudo-modal-historico');

    content.innerHTML = `
                <div class="margem-baixo-lg">
                    <h4>Resumo Financeiro</h4>
                    <div class="grade-layout grade-duas-colunas">
                        <div><strong>Orçamento:</strong> ${formatarMoeda(registro.orcamento)}</div>
                        <div><strong>Total Gastos:</strong> ${formatarMoeda(registro.totais.totalGastos)}</div>
                        <div><strong>Gastos Fixos:</strong> ${formatarMoeda(registro.totais.totalFixos)}</div>
                        <div><strong>Gastos Variáveis:</strong> ${formatarMoeda(registro.totais.totalVariaveis)}</div>
                        <div><strong>Saldo:</strong> <span class="${registro.totais.saldo >= 0 ? 'valor-positivo' : 'valor-negativo'}">${formatarMoeda(registro.totais.saldo)}</span></div>
                        <div><strong>% do Orçamento:</strong> ${registro.totais.percentualGasto.toFixed(1)}%</div>
                    </div>
                </div>
                
                ${registro.gastosFixos.length > 0 ? `
                    <div class="margem-baixo-lg">
                        <h4>Gastos Fixos</h4>
                        <div class="container-lista-gastos">
                            ${registro.gastosFixos.map(gasto => `
                                <div class="item-despesa">
                                    <div class="informacoes-despesa">
                                        <div class="nome-despesa">${gasto.nome}</div>
                                    </div>
                                    <div class="valor-despesa">${formatarMoeda(gasto.valor)}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                ${registro.gastosVariaveis.length > 0 ? `
                    <div class="margem-baixo-lg">
                        <h4>Gastos Variáveis</h4>
                        <div class="container-lista-gastos">
                            ${registro.gastosVariaveis.map(gasto => `
                                <div class="item-despesa">
                                    <div class="informacoes-despesa">
                                        <div class="nome-despesa">${gasto.nome}</div>
                                    </div>
                                    <div class="valor-despesa">${formatarMoeda(gasto.valor)}</div>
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
        mostrarErro('Registro Não Encontrado', 'O registro selecionado não foi encontrado.');
        return;
    }

    mostrarConfirmacao(
        'Restaurar para Edição',
        `Deseja restaurar os dados de <strong>${registro.mes}</strong> para edição?<br><br>⚠️ <strong>Atenção:</strong> Isso irá substituir todos os gastos atuais pelos dados do mês selecionado.`,
        () => {
            planilha.orcamento = registro.orcamento;
            planilha.gastosFixos = [...registro.gastosFixos];
            planilha.gastosVariaveis = [...registro.gastosVariaveis];

            // Remove do histórico
            removerHistorico(id);

            atualizarInterface();
            mostrarSecao('gastos');

            mostrarSucesso('Dados Restaurados!', `Dados de <strong>${registro.mes}</strong> foram restaurados para edição! ✏️`, 'fas fa-undo');
        },
        'fas fa-undo'
    );
}

function removerHistorico(id, mes) {
    if (mes) {
        mostrarConfirmacao(
            'Remover Registro',
            `Tem certeza que deseja remover o registro de <strong>${mes}</strong>?<br><br>Esta ação não pode ser desfeita.`,
            () => {
                planilha.historico = planilha.historico.filter(h => h.id != id);
                salvarDados();
                atualizarInterface();
                mostrarSucesso('Registro Removido!', `Registro de <strong>${mes}</strong> foi removido com sucesso! 🗑️`, 'fas fa-trash');
            },
            'fas fa-trash'
        );
    } else {
        // Remoção silenciosa (usada internamente)
        planilha.historico = planilha.historico.filter(h => h.id != id);
        salvarDados();
        atualizarInterface();
    }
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

            mostrarSucesso('Dados Importados!', 'Seus dados foram importados com sucesso! 📥', 'fas fa-file-import');
        } catch (error) {
            console.error('Erro ao importar:', error);
            mostrarErro('Erro na Importação', `Não foi possível importar os dados:<br><br><strong>${error.message}</strong><br><br>Verifique se o arquivo está no formato correto.`);
        }
    };
    reader.readAsText(file);

    // Limpa o input para permitir reimportação do mesmo arquivo
    event.target.value = '';
}

function resetarDados() {
    console.log('Iniciando processo de reset...');

    // Primeira confirmação
    document.getElementById('titulo-confirmacao').textContent = 'RESETAR TODOS OS DADOS';
    document.getElementById('mensagem-confirmacao').innerHTML = '⚠️ <strong>ATENÇÃO:</strong> Esta ação irá apagar <strong>TODOS os dados permanentemente</strong>.<br><br>• Orçamento atual<br>• Todos os gastos<br>• Todo o histórico<br><br>Esta ação <strong>NÃO PODE SER DESFEITA</strong>.<br><br>Tem certeza absoluta?';
    document.getElementById('icone-confirmacao').className = 'fas fa-exclamation-triangle';

    // Define o callback da primeira confirmação
    document.getElementById('botao-confirmar').onclick = function () {
        console.log('Primeira confirmação aceita, fechando modal...');
        fecharModal('modal-confirmacao');

        // Aguarda um pouco e mostra segunda confirmação
        setTimeout(function () {
            console.log('Mostrando segunda confirmação...');

            document.getElementById('titulo-confirmacao').textContent = 'CONFIRMAÇÃO FINAL';
            document.getElementById('mensagem-confirmacao').innerHTML = '🚨 <strong>ÚLTIMA CONFIRMAÇÃO</strong><br><br>Todos os dados serão <strong>PERDIDOS PERMANENTEMENTE</strong>.<br><br>Deseja realmente continuar?';
            document.getElementById('icone-confirmacao').className = 'fas fa-exclamation-triangle';

            // Define o callback da segunda confirmação
            document.getElementById('botao-confirmar').onclick = function () {
                console.log('Segunda confirmação aceita, executando reset...');
                fecharModal('modal-confirmacao');

                // Aguarda um pouco e executa o reset
                setTimeout(function () {
                    executarResetCompleto();
                }, 300);
            };

            abrirModal('modal-confirmacao');
        }, 300);
    };

    abrirModal('modal-confirmacao');
}

function executarResetCompleto() {
    console.log('=== INICIANDO RESET COMPLETO ===');

    try {
        // 1. Limpa todos os dados da memória
        console.log('1. Limpando dados da memória...');
        planilha = {
            orcamento: 0,
            gastosFixos: [],
            gastosVariaveis: [],
            historico: [],
            secaoAtual: 'orcamento'
        };
        console.log('✓ Dados da memória limpos:', planilha);

        // 2. Limpa o localStorage
        console.log('2. Limpando localStorage...');
        try {
            localStorage.removeItem('planilhaGastos');
            localStorage.clear(); // Limpa tudo para garantir
            console.log('✓ localStorage limpo');
        } catch (e) {
            console.warn('Aviso ao limpar localStorage:', e);
        }

        // 3. Limpa todos os formulários
        console.log('3. Limpando formulários...');
        const forms = document.querySelectorAll('form');
        forms.forEach((form, index) => {
            try {
                form.reset();
                console.log(`✓ Formulário ${index + 1} limpo`);
            } catch (e) {
                console.warn(`Aviso ao limpar formulário ${index + 1}:`, e);
            }
        });

        // 4. Limpa campos específicos manualmente
        console.log('4. Limpando campos específicos...');
        const camposParaLimpar = [
            'valor-orcamento',
            'nome-fixo', 'valor-fixo',
            'nome-variavel', 'valor-variavel',
            'data-fechamento'
        ];

        camposParaLimpar.forEach(id => {
            const campo = document.getElementById(id);
            if (campo) {
                campo.value = '';
                console.log(`✓ Campo ${id} limpo`);
            }
        });

        // 5. Limpa listas de gastos manualmente
        console.log('5. Limpando listas de gastos...');
        const listaFixos = document.getElementById('lista-gastos-fixos');
        const listaVariaveis = document.getElementById('lista-gastos-variaveis');
        const listaHistorico = document.getElementById('lista-historico');

        if (listaFixos) {
            listaFixos.innerHTML = '<p class="texto-centro texto-muted">Nenhum gasto cadastrado</p>';
            console.log('✓ Lista de gastos fixos limpa');
        }

        if (listaVariaveis) {
            listaVariaveis.innerHTML = '<p class="texto-centro texto-muted">Nenhum gasto cadastrado</p>';
            console.log('✓ Lista de gastos variáveis limpa');
        }

        if (listaHistorico) {
            listaHistorico.innerHTML = '<p class="texto-centro texto-muted">Nenhum histórico encontrado</p>';
            console.log('✓ Lista de histórico limpa');
        }

        // 6. Reseta resumo financeiro
        console.log('6. Resetando resumo financeiro...');
        document.getElementById('resumo-orcamento').textContent = 'R$ 0,00';
        document.getElementById('resumo-fixos').textContent = 'R$ 0,00';
        document.getElementById('resumo-variaveis').textContent = 'R$ 0,00';

        const saldoElement = document.getElementById('resumo-saldo');
        saldoElement.textContent = 'R$ 0,00';
        saldoElement.className = 'valor-monetario valor-neutro';
        console.log('✓ Resumo financeiro resetado');

        // 7. Reseta barra de progresso
        console.log('7. Resetando barra de progresso...');
        const barraProgresso = document.getElementById('barra-progresso');
        const textoProgresso = document.getElementById('texto-progresso');
        const infoProgresso = document.getElementById('info-progresso');

        if (barraProgresso) barraProgresso.style.width = '0%';
        if (textoProgresso) textoProgresso.textContent = '0%';
        if (infoProgresso) infoProgresso.textContent = 'Você gastou R$ 0,00 de R$ 0,00';
        console.log('✓ Barra de progresso resetada');

        // 8. Atualiza interface completa
        console.log('8. Atualizando interface...');
        atualizarInterface();
        console.log('✓ Interface atualizada');

        // 9. Volta para seção de orçamento
        console.log('9. Voltando para seção orçamento...');
        mostrarSecao('orcamento');
        console.log('✓ Seção alterada para orçamento');

        // 10. Salva estado limpo
        console.log('10. Salvando estado limpo...');
        salvarDados();
        console.log('✓ Estado limpo salvo');

        console.log('=== RESET COMPLETO FINALIZADO COM SUCESSO ===');

        // 11. Mostra mensagem de sucesso
        setTimeout(function () {
            mostrarSucesso(
                'Dados Resetados!',
                'Todos os dados foram apagados com sucesso!<br><br>✅ Orçamento zerado<br>✅ Gastos removidos<br>✅ Histórico limpo<br><br>Você pode começar do zero agora! 🔄',
                'fas fa-redo'
            );
        }, 500);

    } catch (error) {
        console.error('❌ ERRO DURANTE O RESET:', error);
        mostrarErro(
            'Erro no Reset',
            `Ocorreu um erro ao resetar os dados:<br><br><strong>${error.message}</strong><br><br>Tente recarregar a página e tentar novamente.`
        );
    }
}

// ===== FUNÇÕES DE MODAL =====
function abrirModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('mostrar');
        modal.setAttribute('aria-hidden', 'false');

        // Foca no primeiro elemento focável do modal
        const primeiroFocavel = modal.querySelector('input, button, select, textarea');
        if (primeiroFocavel) {
            setTimeout(() => primeiroFocavel.focus(), 100);
        }

        // Adiciona listener para fechar com ESC
        document.addEventListener('keydown', fecharModalComEsc);
    }
}

function fecharModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('mostrar');
        modal.setAttribute('aria-hidden', 'true');

        // Remove listener do ESC
        document.removeEventListener('keydown', fecharModalComEsc);
    }
}

function fecharModalComEsc(event) {
    if (event.key === 'Escape') {
        const modalAberto = document.querySelector('.modal.mostrar');
        if (modalAberto) {
            fecharModal(modalAberto.id);
        }
    }
}

// Fecha modal ao clicar no backdrop
document.addEventListener('click', function (event) {
    if (event.target.classList.contains('modal')) {
        fecharModal(event.target.id);
    }
});

// ===== FUNÇÕES DE MODAIS PERSONALIZADOS =====

// Variáveis globais para controle dos modais
let callbackConfirmacao = null;
let callbackPrompt = null;
let callbackDuploPrompt = null;

// Modal de Sucesso
function mostrarSucesso(titulo, mensagem, icone = 'fas fa-check-circle') {
    document.getElementById('titulo-sucesso').textContent = titulo;
    document.getElementById('mensagem-sucesso').innerHTML = mensagem;
    document.getElementById('icone-sucesso').className = icone;
    abrirModal('modal-sucesso');
}

// Modal de Erro
function mostrarErro(titulo, mensagem, icone = 'fas fa-exclamation-triangle') {
    document.getElementById('titulo-erro').textContent = titulo;
    document.getElementById('mensagem-erro').innerHTML = mensagem;
    document.getElementById('icone-erro').className = icone;
    abrirModal('modal-erro');
}

// Modal de Confirmação
function mostrarConfirmacao(titulo, mensagem, callback, icone = 'fas fa-question-circle') {
    document.getElementById('titulo-confirmacao').textContent = titulo;
    document.getElementById('mensagem-confirmacao').innerHTML = mensagem;
    document.getElementById('icone-confirmacao').className = icone;

    callbackConfirmacao = callback;
    document.getElementById('botao-confirmar').onclick = function () {
        fecharModal('modal-confirmacao');
        if (callbackConfirmacao) {
            callbackConfirmacao();
            callbackConfirmacao = null;
        }
    };

    abrirModal('modal-confirmacao');
}

// Modal de Prompt
function mostrarPrompt(titulo, mensagem, valorPadrao, callback) {
    document.getElementById('titulo-prompt').textContent = titulo;
    document.getElementById('mensagem-prompt').innerHTML = mensagem;
    document.getElementById('input-prompt').value = valorPadrao || '';

    callbackPrompt = callback;
    abrirModal('modal-prompt');
}

function confirmarPrompt(event) {
    event.preventDefault();
    const valor = document.getElementById('input-prompt').value.trim();

    if (!valor) {
        mostrarErro('Campo Obrigatório', 'Por favor, preencha o campo antes de continuar.');
        return;
    }

    fecharModal('modal-prompt');
    if (callbackPrompt) {
        callbackPrompt(valor);
        callbackPrompt = null;
    }
}

// Modal de Duplo Prompt (para edição de gastos)
function mostrarDuploPrompt(nomeAtual, valorAtual, callback) {
    document.getElementById('input-nome-gasto').value = nomeAtual || '';
    document.getElementById('input-valor-gasto').value = valorAtual || '';

    callbackDuploPrompt = callback;
    abrirModal('modal-duplo-prompt');
}

function confirmarDuploPrompt(event) {
    event.preventDefault();
    const nome = document.getElementById('input-nome-gasto').value.trim();
    const valor = document.getElementById('input-valor-gasto').value;

    if (!nome) {
        mostrarErro('Campo Obrigatório', 'Por favor, insira um nome para o gasto.');
        return;
    }

    if (!valor || parseFloat(valor) <= 0) {
        mostrarErro('Valor Inválido', 'Por favor, insira um valor válido maior que zero.');
        return;
    }

    fecharModal('modal-duplo-prompt');
    if (callbackDuploPrompt) {
        callbackDuploPrompt(nome, parseFloat(valor));
        callbackDuploPrompt = null;
    }
}

// ===== FUNÇÕES DE FEEDBACK =====
function selecionarEstrela(rating) {
    // Remove seleção anterior
    document.querySelectorAll('.estrela').forEach(estrela => {
        estrela.classList.remove('ativa');
    });

    // Adiciona seleção atual
    for (let i = 1; i <= rating; i++) {
        const estrela = document.querySelector(`label[for="star${i}"]`);
        if (estrela) {
            estrela.classList.add('ativa');
        }
    }

    // Marca o radio button
    const radio = document.getElementById(`star${rating}`);
    if (radio) {
        radio.checked = true;
    }

    // Atualiza texto da avaliação
    const textos = {
        1: 'Muito insatisfeito 😞',
        2: 'Insatisfeito 😐',
        3: 'Neutro 😊',
        4: 'Satisfeito 😃',
        5: 'Muito satisfeito 🤩'
    };

    document.getElementById('avaliacao-texto').textContent = textos[rating] || 'Clique nas estrelas para avaliar';
}

function enviarFeedback(event) {
    event.preventDefault();

    // Coleta os dados do formulário
    const nome = document.getElementById('feedback-nome').value.trim();
    const email = document.getElementById('feedback-email').value.trim();
    const tipo = document.getElementById('feedback-tipo').value;
    const assunto = document.getElementById('feedback-assunto').value.trim();
    const mensagem = document.getElementById('feedback-mensagem').value.trim();
    const avaliacao = document.querySelector('input[name="avaliacao"]:checked')?.value || 'Não informado';

    // Validação
    if (!nome || !email || !tipo || !assunto || !mensagem) {
        mostrarErro('Campos Obrigatórios', 'Por favor, preencha todos os campos obrigatórios antes de enviar.');
        return;
    }

    // Validação de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        mostrarErro('Email Inválido', 'Por favor, insira um endereço de email válido.');
        return;
    }

    // Prepara o corpo do email
    const corpoEmail = `
Nome: ${nome}
Email: ${email}
Tipo: ${tipo}
Assunto: ${assunto}
Avaliação: ${avaliacao} estrelas

Mensagem:
${mensagem}

---
Enviado através da Planilha de Gastos Online
Data: ${new Date().toLocaleString('pt-BR')}
            `.trim();

    // Cria o link mailto
    const destinatario = 'stevanmoises67@gmail.com';
    const assuntoEmail = `[Planilha de Gastos] ${tipo} - ${assunto}`;
    const mailtoLink = `mailto:${destinatario}?subject=${encodeURIComponent(assuntoEmail)}&body=${encodeURIComponent(corpoEmail)}`;

    // Tenta abrir o cliente de email
    try {
        window.open(mailtoLink, '_blank');

        // Limpa o formulário
        document.getElementById('formulario-feedback').reset();

        // Remove seleção das estrelas
        document.querySelectorAll('.estrela').forEach(estrela => {
            estrela.classList.remove('ativa');
        });
        document.getElementById('avaliacao-texto').textContent = 'Clique nas estrelas para avaliar';

        // Mostra modal de sucesso
        setTimeout(() => {
            abrirModal('modal-feedback-sucesso');
        }, 500);

    } catch (error) {
        console.error('Erro ao abrir cliente de email:', error);

        // Fallback: copia dados para clipboard
        if (navigator.clipboard) {
            navigator.clipboard.writeText(`Email: ${destinatario}\nAssunto: ${assuntoEmail}\n\n${corpoEmail}`)
                .then(() => {
                    mostrarErro('Cliente de Email', 'Não foi possível abrir o cliente de email automaticamente.<br><br>📋 <strong>Os dados foram copiados para sua área de transferência!</strong><br><br>Cole em seu cliente de email e envie para:<br><strong>stevanmoises67@gmail.com</strong>');
                })
                .catch(() => {
                    mostrarErro('Envio Manual Necessário', `Não foi possível abrir o cliente de email.<br><br>📧 <strong>Envie manualmente para:</strong><br>stevanmoises67@gmail.com<br><br><strong>Assunto:</strong><br>${assuntoEmail}<br><br><strong>Mensagem:</strong><br>${corpoEmail.replace(/\n/g, '<br>')}`);
                });
        } else {
            mostrarErro('Envio Manual Necessário', `Não foi possível abrir o cliente de email.<br><br>📧 <strong>Envie manualmente para:</strong><br>stevanmoises67@gmail.com<br><br><strong>Assunto:</strong><br>${assuntoEmail}<br><br><strong>Mensagem:</strong><br>${corpoEmail.replace(/\n/g, '<br>')}`);
        }
    }
}

// ===== FUNÇÕES UTILITÁRIAS =====
function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}