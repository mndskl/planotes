// Função para abrir o modal de conquistas
        function abrirModalConquistas() {
            const modal = document.getElementById('modal-conquistas'); // ATUALIZADO COM O HÍFEN
            if (modal) {
                modal.style.display = 'flex';
            }
        }

        // Função para fechar o modal (clicando no X ou fora da caixa)
        function fecharModalConquistas(event) {
            const modal = document.getElementById('modal-conquistas'); // ATUALIZADO COM O HÍFEN
            if (modal) {
                modal.style.display = 'none';
            }
        }
        // --- FUNÇÃO ABRIR TEMA CORRIGIDA (SEM Pulos ou Recargas) ---
        let temaAtivo = 'principal';

        function abrirTema(idTema, event) {
            // Se houver um evento de clique, impede o comportamento padrão do link (#)
            if (event) {
                event.preventDefault();
            }

            temaAtivo = idTema;
            const secoesEstudo = document.getElementsByClassName('tema-section');
            const secaoHome = document.getElementById('home-resumo');

            document.querySelectorAll('#nav-modulos a').forEach(btn => {
                btn.classList.remove('sub-nav-active');
            });

            const btnAtivo = document.getElementById(`btn-sub-${idTema}`);
            if (btnAtivo) btnAtivo.classList.add('sub-nav-active');

            // Esconde todas as seções de estudo
            for (let sec of secoesEstudo) {
                sec.style.display = 'none';
            }

            if (idTema === 'home' || idTema === 'principal') {
                if (secaoHome) secaoHome.style.display = 'block';
            } else {
                if (secaoHome) secaoHome.style.display = 'none';
                const secaoSelecionada = document.getElementById(idTema);

                if (secaoSelecionada) {
                    secaoSelecionada.style.display = 'block';

                    // Injeção do botão "rolar até anotação mais recente"
                    const h2 = secaoSelecionada.querySelector('h2');

                    if (h2 && !secaoSelecionada.querySelector('.btn-rolar-fim')) {
                        let wrapper = h2.parentNode;

                        // Verifica se o H2 já está numa caixa flex (como na aba de concursos). Se não estiver, cria uma.
                        if (!wrapper.classList.contains('header-tema-flex')) {
                            wrapper = document.createElement('div');
                            wrapper.className = 'header-tema-flex';
                            h2.parentNode.insertBefore(wrapper, h2);
                            wrapper.appendChild(h2);
                        }

                        const btnRolar = document.createElement('button');
                        btnRolar.className = 'btn-rolar-fim';
                        btnRolar.innerHTML = '↓ mais recente';
                        btnRolar.title = 'Rolar até o final desta área';

                        btnRolar.onclick = (e) => {
                            e.stopPropagation();

                            const titulos = secaoSelecionada.querySelectorAll('h4');
                            if (titulos.length > 0) {
                                // NOVO: Procura o marcador 'recente'. Se não achar, pega o último do arquivo.
                                let ultimoTitulo = secaoSelecionada.querySelector('h4.recente');
                                if (!ultimoTitulo) {
                                    ultimoTitulo = titulos[titulos.length - 1];
                                }

                                if (!ultimoTitulo.classList.contains('aberto')) {
                                    ultimoTitulo.click();
                                }

                                ultimoTitulo.classList.add('marcatexto-ativo');
                                setTimeout(() => { ultimoTitulo.classList.remove('marcatexto-ativo'); }, 3000);

                                const alturaHeader = document.querySelector('header') ? document.querySelector('header').offsetHeight : 80;
                                const posicaoFinal = (ultimoTitulo.getBoundingClientRect().top + window.scrollY) - (alturaHeader + 20);

                                window.scrollTo({
                                    top: Math.max(0, posicaoFinal),
                                    behavior: 'smooth'
                                });
                            }
                        };

                        // Adiciona o botão "mais recente" sempre no final da fileira
                        wrapper.appendChild(btnRolar);
                    }

                    // Envelope responsivo automático para tabelas no celular
                    secaoSelecionada.querySelectorAll('table').forEach(tabela => {
                        if (!tabela.parentElement.classList.contains('table-responsive-wrapper')) {
                            const wrapper = document.createElement('div');
                            wrapper.className = 'table-responsive-wrapper';
                            tabela.parentNode.insertBefore(wrapper, tabela);
                            wrapper.appendChild(tabela);
                        }
                    });
                }
            }

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // --- ATUALIZAÇÃO AUTOMÁTICA DOS RESUMOS DA PÁGINA INICIAL ---
        // 4. Função inteligente de atualizar resumos (Agora com suporte ao marcador .recente)
        function atualizarResumosAutomaticamente() {
            const secoes = document.querySelectorAll('.tema-section:not(#home-resumo)');
            secoes.forEach(secao => {
                let uTitulo = "", uResumo = "";

                // 1. Tenta achar o título com class="recente"
                const tituloMarcado = secao.querySelector('h4.recente');
                if (tituloMarcado) {
                    uTitulo = tituloMarcado.textContent.trim();
                    let proximo = tituloMarcado.nextElementSibling;

                    // Varre todos os blocos abaixo do H4
                    while (proximo && !['H2', 'H3', 'H4'].includes(proximo.tagName)) {

                        // Captura todos os parágrafos dentro desse bloco
                        const paragrafos = proximo.tagName === 'P' ? [proximo] : Array.from(proximo.querySelectorAll('p'));

                        paragrafos.forEach(p => {
                            // MÁGICA AQUI: Verifica se o parágrafo contém a formatação de cor do seu título
                            if (p.innerHTML.includes('var(--cor-acento)')) {
                                // Limpa as tags HTML para exibir só o texto no Card
                                uResumo = p.textContent.replace(/^.*?:/g, '').trim();
                            }
                        });

                        proximo = proximo.nextElementSibling;
                    }
                }

                // 2. Se não houver marcador "recente", usa a leitura padrão de trás pra frente
                if (!uTitulo || !uResumo) {
                    const elementos = secao.querySelectorAll('h4, .content-block p');
                    for (let i = elementos.length - 1; i >= 0; i--) {
                        const el = elementos[i];
                        if (!uResumo && el.tagName === 'P') uResumo = el.textContent.replace(/^.*?:/g, '').trim();
                        if (!uTitulo && el.tagName === 'H4') uTitulo = el.textContent.trim();
                        if (uTitulo && uResumo) break;
                    }
                }

                // 3. Atualiza os textos nos Cards da Visão Geral
                if (uTitulo) {
                    const h4Card = document.getElementById(`card-titulo-${secao.id}`);
                    if (h4Card) h4Card.textContent = uTitulo;
                }
                if (uResumo) {
                    const pCard = document.getElementById(`card-texto-${secao.id}`);
                    if (pCard) pCard.textContent = uResumo.length > 180 ? uResumo.substring(0, 180) + '...' : uResumo;
                }
            });
        }

        // CORREÇÃO: Garante que a função vai rodar assim que o HTML carregar
        window.addEventListener('DOMContentLoaded', atualizarResumosAutomaticamente);
        // --- SISTEMA DE BUSCA INTELIGENTE (COM ROLAGEM DE PRECISÃO) ---
        function filtrarEstudos() {
            let input = document.getElementById('searchInput').value.toLowerCase().trim();
            let secoes = document.getElementsByClassName('tema-section');
            let secaoHome = document.getElementById('home-resumo');
            let encontrouAlgum = false;
            let primeiroElementoExato = null;

            // Função para limpar marcações anteriores
            function removerHighlights(element) {
                let highlights = element.querySelectorAll('.highlight');
                highlights.forEach(h => {
                    let parent = h.parentNode;
                    parent.replaceChild(document.createTextNode(h.textContent), h);
                    parent.normalize();
                });
            }

            // Função para destacar o texto e capturar o primeiro elemento exato
            function aplicarHighlight(element, termo) {
                // O termo é texto literal; escapar regex evita SyntaxError e falsos padrões.
                const termoEscapado = termo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                let regex = new RegExp(`(${termoEscapado})`, 'gi');
                let walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, null, false);
                let nosParaModificar = [];

                while (walker.nextNode()) {
                    if (walker.currentNode.textContent.toLowerCase().includes(termo)) {
                        nosParaModificar.push(walker.currentNode);
                    }
                }

                nosParaModificar.forEach(node => {
                    // Se ainda não achamos o primeiro elemento exato para focar, guardamos o pai deste texto
                    if (!primeiroElementoExato) {
                        primeiroElementoExato = node.parentElement;
                    }

                    let span = document.createElement('span');
                    span.className = 'highlight';
                    span.style.backgroundColor = '#F5D742';
                    span.style.color = '#121212';
                    span.style.fontWeight = 'bold';
                    span.style.padding = '0 2px';
                    span.style.borderRadius = '3px';

                    let parts = node.textContent.split(regex);
                    let fragmento = document.createDocumentFragment();

                    parts.forEach(part => {
                        if (part.toLowerCase() === termo.toLowerCase()) {
                            let s = span.cloneNode(true);
                            s.textContent = part;
                            fragmento.appendChild(s);
                        } else {
                            fragmento.appendChild(document.createTextNode(part));
                        }
                    });
                    node.parentNode.replaceChild(fragmento, node);
                });
            }

            // LÓGICA PRINCIPAL DE BUSCA
            if (input !== "") {
                if (secaoHome) secaoHome.style.display = 'none';
                primeiroElementoExato = null; // Reseta o alvo da rolagem

                for (let i = 0; i < secoes.length; i++) {
                    let section = secoes[i];
                    removerHighlights(section);

                    if (section.textContent.toLowerCase().includes(input)) {
                        section.style.display = "block";
                        section.style.border = "2px solid #F5D742";
                        abrirSanfonaDoResultado(section, input);
                        encontrouAlgum = true;
                        aplicarHighlight(section, input);
                    } else {
                        section.style.display = "none";
                    }
                }
            } else {
                // Se a busca estiver vazia, restaura o estado inicial
                for (let i = 0; i < secoes.length; i++) {
                    removerHighlights(secoes[i]);
                    secoes[i].style.border = "1px solid #2F2F2F";
                }
                abrirTema(temaAtivo);
                encontrouAlgum = true;
            }

            // GESTÃO DA MENSAGEM DE ERRO
            let mensagemErro = document.getElementById('erroBusca');
            if (!mensagemErro) {
                mensagemErro = document.createElement('p');
                mensagemErro.id = 'erroBusca';
                mensagemErro.style.textAlign = 'center';
                document.querySelector('.estudos-area').appendChild(mensagemErro);
            }

            if (input !== "" && !encontrouAlgum) {
                mensagemErro.innerText = "Nenhum resultado encontrado em suas anotações.";
            } else {
                mensagemErro.innerText = "";

                // ROLAGEM DE PRECISÃO ATÉ O ALVO
                if (primeiroElementoExato && input !== "") {
                    setTimeout(() => {
                        // Calcula a altura real do cabeçalho dinamicamente
                        const alturaHeader = document.querySelector('header').offsetHeight || 80;
                        const espacoRespiro = 30; // Margem extra para não grudar no topo

                        const posicaoElemento = primeiroElementoExato.getBoundingClientRect().top + window.scrollY;
                        const posicaoFinal = posicaoElemento - (alturaHeader + espacoRespiro);

                        window.scrollTo({
                            top: Math.max(0, posicaoFinal),
                            behavior: 'smooth'
                        });
                    }, 150); // Timeout de 150ms garante que o DOM expandiu os blocos antes de rolar
                }
            }
        }

        // --- ALTERNÂNCIA DE MODOS DE VISÃO DINÂMICA (CORRIGIDA) ---
        function mudarModoVisao(modo) {
            const viewEstudos = document.getElementById('view-estudos');
            const viewQuadro = document.getElementById('view-quadro');
            const btnPrincipal = document.getElementById('btn-tab-principal');
            const btnEstudos = document.getElementById('btn-tab-estudos');
            const btnQuadro = document.getElementById('btn-tab-quadro');
            const navModulos = document.getElementById('nav-modulos');
            const secaoHome = document.getElementById('home-resumo');
            const agendaSidebar = document.querySelector('.agenda-sidebar');

            // Limpa marcações ativas
            [btnPrincipal, btnEstudos, btnQuadro].forEach(btn => {
                if (btn) btn.classList.remove('ativo');
            });
            document.body.classList.remove('modo-planejamento', 'modo-estudos', 'modo-principal');

            if (modo === 'principal') {
                document.body.classList.add('modo-principal');
                if (btnPrincipal) btnPrincipal.classList.add('ativo');

                viewEstudos.style.display = window.innerWidth <= 900 ? 'flex' : 'grid';
                viewQuadro.style.display = 'none';

                if (secaoHome) secaoHome.style.display = 'block';
                if (agendaSidebar) agendaSidebar.style.display = 'block';
                if (navModulos) navModulos.style.display = 'none';

                document.querySelectorAll('.tema-section').forEach(sec => sec.style.display = 'none');

                renderizarAbasLateral();
                renderizarTarefasLateral();
                renderizarAgua();

            } else if (modo === 'estudos') {
                document.body.classList.add('modo-estudos');
                if (btnEstudos) btnEstudos.classList.add('ativo');

                viewEstudos.style.display = 'block';
                viewQuadro.style.display = 'none';

                if (secaoHome) secaoHome.style.display = 'none';
                if (agendaSidebar) agendaSidebar.style.display = 'none';
                if (navModulos) navModulos.style.display = 'block'; // Mostra o menu superior de disciplinas

                // Abre a última matéria ativa ou cai na padrão de forense de forma estável
                if (temaAtivo === 'home' || temaAtivo === 'principal' || !temaAtivo) {
                    abrirTema('psicologiaforense');
                } else {
                    abrirTema(temaAtivo);
                }

            } else if (modo === 'quadro') {
                document.body.classList.add('modo-planejamento');
                if (btnQuadro) btnQuadro.classList.add('ativo');

                viewEstudos.style.display = 'none';
                viewQuadro.style.display = 'block';
                if (navModulos) navModulos.style.display = 'none';

                renderizarQuadroSemanal();
            }
        }
        // --- SISTEMA DE DADOS & SEMANAS DO PLANEJADOR ---
        function obterSegundaFeira(data) {
            let d = new Date(data);
            let dia = d.getDay();
            let diff = d.getDate() - dia + (dia === 0 ? -6 : 1);
            d.setDate(diff);
            d.setHours(0, 0, 0, 0);
            return d;
        }

        function formatarDataChave(d) {
            let ano = d.getFullYear();
            let mes = ('0' + (d.getMonth() + 1)).slice(-2);
            let dia = ('0' + d.getDate()).slice(-2);
            return `${ano}-${mes}-${dia}`;
        }

        function formatarLabelSemana(segundaFeira) {
            let d1 = new Date(segundaFeira);
            let d2 = new Date(segundaFeira);
            d2.setDate(d1.getDate() + 6);

            let f1 = `${('0' + d1.getDate()).slice(-2)}/${('0' + (d1.getMonth() + 1)).slice(-2)}`;
            let f2 = `${('0' + d2.getDate()).slice(-2)}/${('0' + (d2.getMonth() + 1)).slice(-2)}`;
            return `${f1} a ${f2}`;
        }

        const dataHojeReal = new Date();
        const segundaAtualReal = obterSegundaFeira(dataHojeReal);
        const chaveSemanaReal = formatarDataChave(segundaAtualReal);

        let semanaVisualizada = obterSegundaFeira(dataHojeReal);
        let chaveSemanaVisualizada = formatarDataChave(semanaVisualizada);

        function lerJSONLocal(chave, fallback = {}) {
            try {
                const valor = localStorage.getItem(chave);
                if (!valor) return fallback;
                const parsed = JSON.parse(valor);
                return parsed && typeof parsed === 'object' ? parsed : fallback;
            } catch (erro) {
                console.warn(`Dados locais inválidos em ${chave}; usando padrão seguro.`, erro);
                return fallback;
            }
        }

        let bancoSemanas = lerJSONLocal('planotes_banco_semanas');
        let dadosCarregadosDaNuvem = false;
        let tarefasPendentesDeSincronizacao = false;
        let aguaPendenteDeSincronizacao = false;
        let diaPendenteDeSincronizacao = false;

        // Abreviações ajustadas para leitura limpa
        const dias = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
        const nomesCompletos = {
            'seg': 'segunda-feira', 'ter': 'terça-feira', 'qua': 'quarta-feira',
            'qui': 'quinta-feira', 'sex': 'sexta-feira', 'sáb': 'sábado', 'dom': 'domingo',
            'concluidas': 'todas as tarefas concluídas'
        };

        const diaSemanaIndex = dataHojeReal.getDay();
        const diaHojeLabel = dias[diaSemanaIndex === 0 ? 6 : diaSemanaIndex - 1];
        let diaAtivoLateral = diaHojeLabel;

        // --- NOVO BANCO DE DADOS DE ÁGUA E DIA CONCLUÍDO ---
        let bancoAgua = lerJSONLocal('bancoAguaHistorico');
        let bancoDiaConcluido = lerJSONLocal('bancoDiaConcluidoHistorico');

        // Descobre a data exata em formato YYYY-MM-DD da aba que está clicada
        function obterDataAtiva() {
            if (diaAtivoLateral === 'concluidas') return null; // A aba concluídas não tem água
            let d = new Date(semanaVisualizada);
            let offset = dias.indexOf(diaAtivoLateral);
            if (offset !== -1) d.setDate(d.getDate() + offset);
            return formatarDataChave(d);
        }

        // --- SISTEMA DE PONTUAÇÃO POR SEMANA VISUALIZADA (SKOS) ---
        function calcularTotalSkosDaSemana() {
            let totalConcluidas = 0;
            let semanaAtiva = bancoSemanas[chaveSemanaVisualizada];

            if (semanaAtiva) {
                for (let dia in semanaAtiva) {
                    if (Array.isArray(semanaAtiva[dia])) {
                        semanaAtiva[dia].forEach(tarefa => {
                            if (tarefa.concluida) {
                                totalConcluidas++;
                            }
                        });
                    }
                }
            }
            let pontos = totalConcluidas * 5;
            let texto = pontos === 1 ? `${pontos} sko` : `${pontos} skos`;
            return `✦ ${texto}`;
        }

        function atualizarPlacarSkos() {
            const textoPlacar = calcularTotalSkosDaSemana();
            const placarLateral = document.getElementById('placar-skos-lateral');
            const placarQuadro = document.getElementById('placar-skos-quadro');
            if (placarLateral) placarLateral.innerText = textoPlacar;
            if (placarQuadro) placarQuadro.innerText = textoPlacar;
        }

        // --- SISTEMA DO QUADRO DE ÁGUA (300ml a 2.1L) ---
        function renderizarAgua() {
            const dataAtiva = obterDataAtiva();
            const waterContainer = document.querySelector('.water-tracker');

            // Esconde o quadro de água se estiver na aba "todas concluídas"
            if (!dataAtiva) {
                if (waterContainer) waterContainer.style.display = 'none';
                return;
            } else {
                if (waterContainer) waterContainer.style.display = 'block';
            }

            let waterCount = bancoAgua[dataAtiva] || 0;

            const grid = document.getElementById('water-grid');
            const text = document.getElementById('water-text');
            const bar = document.getElementById('water-bar');
            if (!grid) return;

            grid.innerHTML = '';
            for (let i = 0; i < 7; i++) {
                const box = document.createElement('div');
                box.className = `water-box ${i < waterCount ? 'active' : ''}`;
                box.innerHTML = i < waterCount ? '≈' : '';
                box.onclick = () => alternarAgua(i);
                grid.appendChild(box);
            }

            let mlTotal = waterCount * 300;
            let litrosTexto = mlTotal >= 1000 ? `${(mlTotal / 1000).toFixed(1)} L` : `${mlTotal} ml`;
            if (text) text.innerText = `${litrosTexto} / 2.1 L`;
            if (bar) bar.style.width = `${(waterCount / 7) * 100}%`;
        }

        async function alternarAgua(index) {
            const dataAtiva = obterDataAtiva();
            if (!dataAtiva) return;

            let currentCount = bancoAgua[dataAtiva] || 0;

            if (currentCount === index + 1) {
                bancoAgua[dataAtiva] = index; // desmarca
            } else {
                bancoAgua[dataAtiva] = index + 1; // marca
                const audio = document.getElementById('audio-agua');
                if (audio) {
                    audio.currentTime = 0;
                    audio.play().catch(e => console.log("Áudio bloqueado ou não encontrado:", e));
                }
            }

            localStorage.setItem('bancoAguaHistorico', JSON.stringify(bancoAgua));
            renderizarAgua();

            if (!window.db || !dadosCarregadosDaNuvem) {
                aguaPendenteDeSincronizacao = true;
                return;
            }
            try {
                await window.setDoc(window.doc(window.db, "meu_sistema", "agua_historico"), {
                    registros: bancoAgua
                }, { merge: true });
            } catch (e) {
                console.error("Erro ao salvar água na nuvem: ", e);
            }
        }
        // --- SISTEMA DE DIA CONCLUÍDO ---
        // NOVA FUNÇÃO: Conta as medalhas e atualiza os lugares corretos diretamente
        function atualizarPlacarMedalhas() {
            let totalMedalhas = 0;

            // Vasculha o histórico e conta cada dia concluído
            for (let data in bancoDiaConcluido) {
                if (bancoDiaConcluido[data] === true) {
                    totalMedalhas++;
                }
            }

            // 1. Atualiza o número gigante do Modal (usando o ID placar-medalhas)
            const placarModal = document.getElementById('placar-medalhas');
            if (placarModal) {
                placarModal.innerText = totalMedalhas;
            }

            // 2. Atualiza TODOS os pequenos contadores da tela (Agenda Lateral e Topo)
            const spansMedalhas = document.querySelectorAll('#num-medalhas');
            spansMedalhas.forEach(span => {
                span.innerText = totalMedalhas;
            });

            // 3. NOVO: Atualiza a aba do Quadro de Planejamento Semanal
            const placarQuadro = document.getElementById('placar-medalhas-quadro');
            if (placarQuadro) {
                placarQuadro.innerText = '🏅 ' + totalMedalhas;
            }
        }
        let diaConcluidoHoje = false;

        function verificarResetDiaConcluido() {
            const dataHoje = formatarDataChave(new Date());
            const dataSalva = localStorage.getItem('dataUltimoDiaConcluido');

            if (dataSalva !== dataHoje) {
                diaConcluidoHoje = false;
                localStorage.setItem('diaConcluidoStatus', 'false');
                localStorage.setItem('dataUltimoDiaConcluido', dataHoje);
            } else {
                diaConcluidoHoje = localStorage.getItem('diaConcluidoStatus') === 'true';
            }
        }

        function renderizarDiaConcluido() {
            const dataAtiva = obterDataAtiva();
            const box = document.getElementById('box-dia-concluido');
            const texto = document.getElementById('text-dia-concluido');
            if (!box || !texto) return;

            if (!dataAtiva) {
                box.style.display = 'none'; // Esconde na aba concluídas
                return;
            } else {
                box.style.display = 'flex';
            }

            let concluido = bancoDiaConcluido[dataAtiva] || false;

            if (concluido) {
                box.classList.add('concluido');
                texto.innerHTML = '✨ dia concluído com sucesso!';
            } else {
                box.classList.remove('concluido', 'animar-comemoracao');
                texto.innerHTML = '✨ encerrar o dia';
            }
            // ADICIONE ESTA LINHA AQUI: Atualiza as medalhas sempre que a tela do dia concluído renderizar
            atualizarPlacarMedalhas();
        }

        async function alternarDiaConcluido() {
            const dataAtiva = obterDataAtiva();
            if (!dataAtiva) return;

            let concluido = !(bancoDiaConcluido[dataAtiva] || false);
            bancoDiaConcluido[dataAtiva] = concluido;

            const box = document.getElementById('box-dia-concluido');

            if (concluido) {
                if (box) {
                    box.classList.remove('animar-comemoracao');
                    void box.offsetWidth;
                    box.classList.add('animar-comemoracao');
                }
                const audio = document.getElementById('audio-dia-concluido');
                if (audio) {
                    audio.currentTime = 0;
                    audio.play().catch(e => console.log("Áudio bloqueado:", e));
                }
            }

            localStorage.setItem('bancoDiaConcluidoHistorico', JSON.stringify(bancoDiaConcluido));
            renderizarDiaConcluido();

            if (!window.db || !dadosCarregadosDaNuvem) {
                diaPendenteDeSincronizacao = true;
                return;
            }
            try {
                await window.setDoc(window.doc(window.db, "meu_sistema", "dia_concluido_historico"), {
                    registros: bancoDiaConcluido
                }, { merge: true });
            } catch (e) {
                console.error("Erro ao salvar dia concluído na nuvem: ", e);
            }
        }

        function migrarDadosAntigos() {
            let agendaAntiga = lerJSONLocal('minhaAgendaMinimalista', null);
            if (agendaAntiga && !bancoSemanas[chaveSemanaReal]) {
                bancoSemanas[chaveSemanaReal] = agendaAntiga;
                localStorage.removeItem('minhaAgendaMinimalista');
                salvarBancoSemanas();
            }
        }

        function garantirSemanaExiste() {
            if (!bancoSemanas[chaveSemanaVisualizada]) {
                bancoSemanas[chaveSemanaVisualizada] = {};
            }
        }

        async function salvarBancoSemanas() {
            localStorage.setItem('planotes_banco_semanas', JSON.stringify(bancoSemanas));
            atualizarPlacarSkos();
            if (!window.db || !dadosCarregadosDaNuvem) {
                tarefasPendentesDeSincronizacao = true;
                return;
            }
            try {
                await window.setDoc(window.doc(window.db, "meu_sistema", "tarefas"), {
                    semanas: bancoSemanas
                });
            } catch (e) {
                console.error("Erro ao salvar tarefas na nuvem: ", e);
            }
        }

        function pegarDadosDaSemanaAtiva() {
            return bancoSemanas[chaveSemanaVisualizada];
        }

        function temConcluidas(dia) {
            let dados = pegarDadosDaSemanaAtiva();
            if (!dados[dia]) return false;
            return dados[dia].some(t => t.concluida);
        }

        let sistemaInicializado = false;
        function inicializarSistema() {
            if (sistemaInicializado) return;
            sistemaInicializado = true;
            migrarDadosAntigos();
            garantirSemanaExiste();
            atualizarLabelsDeNavegacao();
            renderizarAbasLateral();
            renderizarTarefasLateral();
            atualizarPlacarSkos();
            renderizarAgua();
            renderizarDiaConcluido();
            atualizarResumosAutomaticamente();
            abrirTema('principal');
            mudarModoVisao('principal')
        }

        // --- CONTROLE DA NAVEGAÇÃO DE SEMANAS ---
        function alterarSemanas(delta) {
            semanaVisualizada.setDate(semanaVisualizada.getDate() + (delta * 7));
            chaveSemanaVisualizada = formatarDataChave(semanaVisualizada);
            garantirSemanaExiste();
            atualizarLabelsDeNavegacao();
            atualizarPlacarSkos(); // Atualiza o placar para refletir a nova semana exibida
        }

        function mudarSemanaLateral(delta) {
            alterarSemanas(delta);
            renderizarAbasLateral();
            renderizarTarefasLateral();
            renderizarAgua(); // <--- ADCIONADO
            renderizarDiaConcluido(); // <--- ADICIONADO
        }

        function mudarSemanaQuadro(delta) {
            alterarSemanas(delta);
            renderizarQuadroSemanal();
        }

        function atualizarLabelsDeNavegacao() {
            let label = (chaveSemanaVisualizada === chaveSemanaReal)
                ? "semana atual"
                : formatarLabelSemana(semanaVisualizada);

            document.getElementById('nav-semana-label-lateral').innerText = label;

            let labelQuadro = document.getElementById('nav-semana-label-quadro');
            if (labelQuadro) labelQuadro.innerText = label;
        }

        // --- AGENDA LATERAL ---
        // --- AGENDA LATERAL ---
        function renderizarAbasLateral() {
            const abasContainer = document.getElementById('abas-container');
            if (!abasContainer) return;
            abasContainer.innerHTML = '';

            dias.forEach(dia => {
                const btn = document.createElement('button');
                btn.className = `aba-btn ${dia === diaAtivoLateral ? 'ativa' : ''}`;
                let indicacao = temConcluidas(dia) ? ' •' : '';
                btn.innerText = dia + indicacao;
                btn.onclick = () => mudarAbaLateral(dia);
                abasContainer.appendChild(btn);
            });

            const btnConcluidas = document.createElement('button');
            // CORRIGIDO: Padronizado para 'concluidas' minúsculo
            btnConcluidas.className = `aba-btn ${diaAtivoLateral === 'concluidas' ? 'ativa' : ''}`;
            btnConcluidas.innerText = '✓ concluídas';
            btnConcluidas.style.color = diaAtivoLateral === 'concluidas' ? '#121212' : '#F5D742';
            if (diaAtivoLateral === 'concluidas') btnConcluidas.style.backgroundColor = '#F5D742';
            btnConcluidas.onclick = () => mudarAbaLateral('concluidas');
            abasContainer.appendChild(btnConcluidas);

            let sufixoVisualizacao = chaveSemanaVisualizada !== chaveSemanaReal ? " (histórico)" : "";
            document.getElementById('dia-atual-label').innerText = nomesCompletos[diaAtivoLateral] + sufixoVisualizacao;
        }

        function mudarAbaLateral(dia) {
            diaAtivoLateral = dia;
            renderizarAbasLateral();
            renderizarTarefasLateral();
            renderizarAgua(); // <--- ADCIONADO
            renderizarDiaConcluido(); // <--- ADICIONADO

            const divInput = document.getElementById('containerInputTarefa');
            if (diaAtivoLateral === 'concluidas') {
                divInput.style.display = 'none';
            } else {
                divInput.style.display = 'flex';
                document.getElementById('inputTarefa').focus();
            }
        }

        function criarElementoTarefa(tarefa, dia, index) {
            const li = document.createElement('li');
            if (tarefa.concluida) li.classList.add('concluida');

            const span = document.createElement('span');
            span.addEventListener('click', () => alternarConclusao(dia, index));
            const texto = document.createTextNode(String(tarefa.texto ?? ''));
            span.appendChild(texto);

            const botao = document.createElement('button');
            botao.type = 'button';
            botao.title = 'Excluir';
            botao.setAttribute('aria-label', 'Excluir tarefa');
            botao.textContent = '✕';
            botao.addEventListener('click', () => removerTarefa(dia, index));

            li.append(span, botao);
            return li;
        }

        function renderizarTarefasLateral() {
            const lista = document.getElementById('listaTarefas');
            let dadosAgendaAtual = pegarDadosDaSemanaAtiva();
            if (!lista) return;
            lista.innerHTML = '';

            // CORRIGIDO: Padronizado para 'concluidas' minúsculo
            if (diaAtivoLateral === 'concluidas') {
                let totalConcluidas = 0;
                dias.forEach(dia => {
                    const tarefasDia = dadosAgendaAtual[dia] || [];
                    tarefasDia.forEach((tarefa, index) => {
                        if (tarefa.concluida) {
                            totalConcluidas++;
                            const li = criarElementoTarefa(tarefa, dia, index);
                            const span = li.querySelector('span');
                            const tag = document.createElement('strong');
                            tag.className = 'tag-dia';
                            tag.textContent = dia;
                            span.prepend(tag, document.createTextNode(' '));
                            lista.appendChild(li);
                        }
                    });
                });

                if (totalConcluidas === 0) {
                    lista.innerHTML = `<div class="agenda-vazia">nenhuma tarefa concluída nesta semana.</div>`;
                }
                return;
            }

            const tarefasDia = dadosAgendaAtual[diaAtivoLateral] || [];
            if (tarefasDia.length === 0) {
                lista.innerHTML = `<div class="agenda-vazia">nenhuma tarefa.</div>`;
                return;
            }

            tarefasDia.forEach((tarefa, index) => {
                lista.appendChild(criarElementoTarefa(tarefa, diaAtivoLateral, index));
            });
        }

        function adicionarTarefaLateral() {
            const input = document.getElementById('inputTarefa');
            const texto = input.value.trim();
            if (!texto || diaAtivoLateral === 'concluidas') return;

            let dadosAgendaAtual = pegarDadosDaSemanaAtiva();
            if (!dadosAgendaAtual[diaAtivoLateral]) dadosAgendaAtual[diaAtivoLateral] = [];
            dadosAgendaAtual[diaAtivoLateral].unshift({ texto: texto, concluida: false });

            // --- TOCA O SOM DE NOVA TAREFA ---
            const audio = document.getElementById('audio-nova-tarefa');
            if (audio) {
                audio.currentTime = 0; // Reinicia para poder tocar várias vezes seguidas
                audio.play().catch(e => console.log("Áudio bloqueado ou não encontrado:", e));
            }

            input.value = '';
            salvarBancoSemanas();
            renderizarAbasLateral();
            renderizarTarefasLateral();
        }

        // --- QUADRO SEMANAL EM 2 LINHAS ---
        function renderizarQuadroSemanal() {
            const grid = document.getElementById('quadro-grid-container');
            if (!grid) return;
            grid.innerHTML = '';
            let dadosAgendaAtual = pegarDadosDaSemanaAtiva();

            dias.forEach(dia => {
                const coluna = document.createElement('div');
                let ehHoje = (dia === diaHojeLabel && chaveSemanaVisualizada === chaveSemanaReal);
                coluna.className = `coluna-dia ${ehHoje ? 'hoje' : ''}`;
                if (chaveSemanaVisualizada < chaveSemanaReal) {
                    coluna.classList.add('passado');
                }

                let tagHoje = ehHoje ? ' <span style="font-size:0.65rem; background:#F5D742; padding:0.1rem 0.35rem; border-radius:4px; color:#121212; font-weight:bold;">Hoje</span>' : '';

                coluna.innerHTML = `
                    <div class="coluna-titulo">
                        <span>${nomesCompletos[dia].split('-')[0]}</span>
                        ${tagHoje}
                    </div>
                    <div class="coluna-input">
                        <input type="text" id="input-quadro-${dia}" placeholder="nova tarefa..." onkeypress="if(event.key === 'Enter') adicionarTarefaQuadro('${dia}')">
                        <button onclick="adicionarTarefaQuadro('${dia}')">+</button>
                    </div>
                    <ul class="coluna-lista" id="lista-quadro-${dia}"></ul>
                `;
                grid.appendChild(coluna);

                const listaUl = coluna.querySelector(`#lista-quadro-${dia}`);
                const tarefasDia = dadosAgendaAtual[dia] || [];

                if (tarefasDia.length === 0) {
                    listaUl.innerHTML = `<li style="background:transparent; border:none; color:#666666; font-style:italic; font-size:0.75rem; justify-content:center;">sem tarefas</li>`;
                } else {
                    tarefasDia.forEach((tarefa, index) => {
                        listaUl.appendChild(criarElementoTarefa(tarefa, dia, index));
                    });
                }
            });
        }

        function adicionarTarefaQuadro(dia) {
            const input = document.getElementById(`input-quadro-${dia}`);
            const texto = input.value.trim();
            if (!texto) return;

            let dadosAgendaAtual = pegarDadosDaSemanaAtiva();
            if (!dadosAgendaAtual[dia]) dadosAgendaAtual[dia] = [];
            dadosAgendaAtual[dia].unshift({ texto: texto, concluida: false });

            // --- TOCA O SOM DE NOVA TAREFA ---
            const audio = document.getElementById('audio-nova-tarefa');
            if (audio) {
                audio.currentTime = 0;
                audio.play().catch(e => console.log("Áudio bloqueado ou não encontrado:", e));
            }

            salvarBancoSemanas();
            renderizarQuadroSemanal();
            setTimeout(() => {
                const novoInput = document.getElementById(`input-quadro-${dia}`);
                if (novoInput) novoInput.focus();
            }, 30);
        }

        // --- AÇÕES GERAIS ---
        function alternarConclusao(diaAlvo, index) {
            // Toca o áudio apenas ao marcar como concluída
            if (!bancoSemanas[chaveSemanaVisualizada][diaAlvo][index].concluida) {
                const audio = document.getElementById('audio-conclusao');
                if (audio) {
                    audio.currentTime = 0; // Reinicia o áudio caso ele toque várias vezes seguidas
                    audio.play();
                }
            }

            let dadosAgendaAtual = pegarDadosDaSemanaAtiva();
            dadosAgendaAtual[diaAlvo][index].concluida = !dadosAgendaAtual[diaAlvo][index].concluida;

            salvarBancoSemanas();

            // Atualiza a tela conforme o modo
            const viewQuadro = document.getElementById('view-quadro');
            if (viewQuadro && viewQuadro.style.display === 'block') {
                renderizarQuadroSemanal();
            } else {
                renderizarAbasLateral();
                renderizarTarefasLateral();
            }
        }

        function removerTarefa(diaAlvo, index) {
            let dadosAgendaAtual = pegarDadosDaSemanaAtiva();
            dadosAgendaAtual[diaAlvo].splice(index, 1);
            salvarBancoSemanas();

            if (document.getElementById('view-quadro').style.display === 'block') {
                renderizarQuadroSemanal();
            } else {
                renderizarAbasLateral();
                renderizarTarefasLateral();
            }
        }

        async function carregarDadosDaNuvem() {
            if (!window.db) return;
            try {
                // 1. Busca as Tarefas da Nuvem
                const docTarefas = await window.getDoc(window.doc(window.db, "meu_sistema", "tarefas"));
                if (docTarefas.exists() && !tarefasPendentesDeSincronizacao) {
                    bancoSemanas = docTarefas.data().semanas || {};
                    localStorage.setItem('planotes_banco_semanas', JSON.stringify(bancoSemanas));
                }

                // 2. Busca o Histórico de Água da Nuvem
                const docAgua = await window.getDoc(window.doc(window.db, "meu_sistema", "agua_historico"));
                if (docAgua.exists() && !aguaPendenteDeSincronizacao) {
                    bancoAgua = docAgua.data().registros || {};
                    localStorage.setItem('bancoAguaHistorico', JSON.stringify(bancoAgua));
                }

                /// 3. Busca o Histórico de "Dia Concluído" da Nuvem
                const docDia = await window.getDoc(window.doc(window.db, "meu_sistema", "dia_concluido_historico"));
                if (docDia.exists() && !diaPendenteDeSincronizacao) {
                    bancoDiaConcluido = docDia.data().registros || {};
                    localStorage.setItem('bancoDiaConcluidoHistorico', JSON.stringify(bancoDiaConcluido));
                }

                dadosCarregadosDaNuvem = true;
                inicializarSistema();

                // Sincroniza qualquer edição feita durante o bootstrap sem sobrescrevê-la.
                if (tarefasPendentesDeSincronizacao) await salvarBancoSemanas();
                if (aguaPendenteDeSincronizacao) {
                    await window.setDoc(window.doc(window.db, "meu_sistema", "agua_historico"), { registros: bancoAgua }, { merge: true });
                    aguaPendenteDeSincronizacao = false;
                }
                if (diaPendenteDeSincronizacao) {
                    await window.setDoc(window.doc(window.db, "meu_sistema", "dia_concluido_historico"), { registros: bancoDiaConcluido }, { merge: true });
                    diaPendenteDeSincronizacao = false;
                }
            } catch (e) {
                console.error("Erro ao buscar dados do Firebase:", e);
                inicializarSistema();
            }
        }

        // Aguarda a conexão do Firebase no topo da página antes de carregar seus dados.
        // O teste de window.db também cobre o caso em que o módulo do Firebase
        // terminou antes de este script registrar o evento firebasePronto.
        let carregamentoNuvemIniciado = false;
        function iniciarCarregamentoDaNuvem() {
            if (carregamentoNuvemIniciado || !window.db) return;
            carregamentoNuvemIniciado = true;
            carregarDadosDaNuvem();
        }
        window.addEventListener('firebasePronto', iniciarCarregamentoDaNuvem);
        if (window.db) iniciarCarregamentoDaNuvem();

        // Proteção e Pré-carregamento Visual Imediato
        document.addEventListener('DOMContentLoaded', () => {
            // --- NOVO: Desenha a estrutura instantaneamente para não ficar com a tela "vazia" ---
            garantirSemanaExiste();
            renderizarAbasLateral();
            renderizarAgua();
            renderizarDiaConcluido();
            renderizarTarefasLateral();
            // -----------------------------------------------------------------------------

            setTimeout(() => {
                if (!dadosCarregadosDaNuvem) inicializarSistema();
            }, 2000);
        });



// --- LÓGICA DE BLOQUEIO POR SENHA ---
const SENHA_CORRETA = 'mnkl';

function verificarSenhaApp() {
    const inputSenha = document.getElementById('input-senha-app');
    const msgErro = document.getElementById('erro-senha-app');
    const telaBloqueio = document.getElementById('tela-bloqueio');
    const modal = document.querySelector('.bloqueio-modal');
    if (!inputSenha || !telaBloqueio) return;

    if (inputSenha.value === SENHA_CORRETA) {
        telaBloqueio.classList.add('desbloqueado');
        document.body.classList.remove('bloqueado');
        if (msgErro) msgErro.style.display = 'none';
        sessionStorage.setItem('planotes_desbloqueado', 'sim');
    } else {
        if (msgErro) msgErro.style.display = 'block';
        inputSenha.value = '';
        inputSenha.focus();
        if (modal) {
            modal.classList.remove('tremer');
            void modal.offsetWidth;
            modal.classList.add('tremer');
        }
    }
}
window.verificarSenhaApp = verificarSenhaApp;

function alternarVisibilidadeSenha() {
    const input = document.getElementById('input-senha-app');
    const botao = document.getElementById('btn-mostrar-senha');
    if (!input || !botao) return;
    const visivel = input.type === 'text';
    input.type = visivel ? 'password' : 'text';
    botao.textContent = visivel ? 'mostrar senha' : 'ocultar senha';
    botao.setAttribute('aria-pressed', String(!visivel));
}
window.alternarVisibilidadeSenha = alternarVisibilidadeSenha;

document.addEventListener('DOMContentLoaded', () => {
    const telaBloqueio = document.getElementById('tela-bloqueio');
    const inputSenha = document.getElementById('input-senha-app');
    if (sessionStorage.getItem('planotes_desbloqueado') === 'sim') {
        if (telaBloqueio) telaBloqueio.classList.add('desbloqueado');
        document.body.classList.remove('bloqueado');
    } else {
        document.body.classList.add('bloqueado');
        if (inputSenha) setTimeout(() => inputSenha.focus(), 100);
    }
});

// --- MODAL DO CRONOGRAMA ---
function abrirModalCronograma() {
    const modal = document.getElementById('modal-cronograma');
    if (modal) modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}
function fecharModalCronograma() {
    const modal = document.getElementById('modal-cronograma');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = '';
}
window.abrirModalCronograma = abrirModalCronograma;
window.fecharModalCronograma = fecharModalCronograma;

let checksCronogramaSalvos = {};
async function inicializarChecksCronograma() {
    checksCronogramaSalvos = lerJSONLocal('planotes_cronograma_checks');
    if (window.db && window.getDoc && window.doc) {
        try {
            const snap = await window.getDoc(window.doc(window.db, 'meu_sistema', 'cronograma_checks'));
            if (snap.exists() && snap.data().registros) {
                checksCronogramaSalvos = snap.data().registros;
                localStorage.setItem('planotes_cronograma_checks', JSON.stringify(checksCronogramaSalvos));
            }
        } catch (erro) {
            console.warn('Modo offline: usando checks locais do cronograma.', erro);
        }
    }
    document.querySelectorAll('.modal-body-scroll td').forEach((td, index) => {
        if (!(td.querySelector('.bloco-title') || td.classList.contains('sabado'))) return;
        const idBloco = `cronograma-bloco-${index}`;
        if (!td.classList.contains('td-clicavel')) {
            td.classList.add('td-clicavel');
            const check = document.createElement('div');
            check.className = 'check-cronograma';
            check.textContent = '✓';
            td.insertBefore(check, td.firstChild);
            td.addEventListener('click', async () => {
                const concluido = td.classList.toggle('bloco-concluido');
                checksCronogramaSalvos[idBloco] = concluido;
                localStorage.setItem('planotes_cronograma_checks', JSON.stringify(checksCronogramaSalvos));
                if (concluido) {
                    const audio = document.getElementById('audio-conclusao');
                    if (audio) { audio.currentTime = 0; audio.play().catch(() => {}); }
                }
                if (window.db && window.setDoc && window.doc) {
                    await window.setDoc(window.doc(window.db, 'meu_sistema', 'cronograma_checks'), { registros: checksCronogramaSalvos }, { merge: true });
                }
            });
        }
        td.classList.toggle('bloco-concluido', Boolean(checksCronogramaSalvos[idBloco]));
    });
}
document.addEventListener('DOMContentLoaded', inicializarChecksCronograma);
window.addEventListener('firebasePronto', inicializarChecksCronograma);

// Conteúdos de matérias são carregados separadamente para reduzir o HTML inicial.
async function carregarConteudosDasMaterias() {
    const placeholders = document.querySelectorAll('[data-materia]');
    const resultados = await Promise.allSettled(Array.from(placeholders).map(async (placeholder) => {
        const id = placeholder.dataset.materia;
        const resposta = await fetch(`content/${id}.html`);
        if (!resposta.ok) throw new Error(`Não foi possível carregar a matéria ${id}`);
        placeholder.outerHTML = await resposta.text();
    }));

    const falhas = resultados.filter(resultado => resultado.status === 'rejected');
    if (falhas.length > 0) {
        console.error('Falha ao carregar matérias:', falhas.map(falha => falha.reason));
        placeholders.forEach(placeholder => {
            if (placeholder.isConnected) {
                placeholder.innerHTML = '<p class="erro-carregamento">Não foi possível carregar esta matéria. Verifique se a pasta <code>content</code> está junto do index.html e abra o app por um servidor local.</p>';
            }
        });
    }

    document.dispatchEvent(new Event('conteudoMateriasPronto'));
}

// Se os arquivos terminarem depois do primeiro temporizador, inicializa a tela
// imediatamente, sem esconder as matérias recém-inseridas.
document.addEventListener('conteudoMateriasPronto', () => {
    if (document.readyState !== 'loading') inicializarSistema();
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(err => console.warn('Service worker indisponível:', err)));
}

carregarConteudosDasMaterias().catch(err => {
    console.error('Erro ao carregar as matérias:', err);
    document.dispatchEvent(new Event('conteudoMateriasPronto'));
});
