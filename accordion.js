(function () {
    function agruparConteudo(titulo) {
        const conteudo = [];
        let proximo = titulo.nextElementSibling;
        while (proximo && !['H2', 'H3', 'H4'].includes(proximo.tagName)) {
            conteudo.push(proximo);
            proximo.style.display = 'none';
            proximo = proximo.nextElementSibling;
        }
        return conteudo;
    }

    function inicializarSanfonas() {
        document.querySelectorAll('.tema-section h4').forEach(titulo => {
            if (titulo.dataset.sanfonaInicializada) return;
            titulo.dataset.sanfonaInicializada = 'true';
            const conteudo = agruparConteudo(titulo);
            titulo.addEventListener('click', () => {
                titulo.classList.toggle('aberto');
                const aberto = titulo.classList.contains('aberto');
                conteudo.forEach(elemento => elemento.style.display = aberto ? '' : 'none');
            });
        });

        const secaoConcursos = document.getElementById('concursos');
        if (!secaoConcursos) return;
        secaoConcursos.querySelectorAll('p').forEach(p => {
            const texto = p.textContent.trim().toLowerCase().replace(':', '');
            if (!p.querySelector('strong') || !['comentários sobre questões', 'comentarios sobre questoes'].includes(texto)) return;
            if (p.dataset.comentariosInicializados) return;
            p.dataset.comentariosInicializados = 'true';
            p.classList.add('comentarios-toggle');
            const itens = [];
            let proximo = p.nextElementSibling;
            while (proximo) {
                const tag = proximo.tagName;
                const outroTitulo = ['H2', 'H3', 'H4', 'H5', 'H6'].includes(tag);
                const subtitulo = tag === 'P' && proximo.innerHTML.includes('var(--cor-acento)');
                const outroComentario = tag === 'P' && proximo.textContent.trim().toLowerCase().startsWith('comentários sobre questões');
                if (outroTitulo || subtitulo || outroComentario) break;
                itens.push(proximo);
                proximo.classList.add('comentarios-ocultos');
                proximo = proximo.nextElementSibling;
            }
            p.addEventListener('click', e => {
                e.stopPropagation();
                p.classList.toggle('aberto');
                const aberto = p.classList.contains('aberto');
                itens.forEach(el => el.classList.toggle('comentarios-ocultos', !aberto));
            });
        });
    }

    window.inicializarSanfonas = inicializarSanfonas;
    window.abrirSanfonaDoResultado = function (section, termo) {
        section.querySelectorAll('h4').forEach(titulo => {
            const bloco = [titulo];
            let proximo = titulo.nextElementSibling;
            while (proximo && !['H2', 'H3', 'H4'].includes(proximo.tagName)) {
                bloco.push(proximo);
                proximo = proximo.nextElementSibling;
            }
            const contem = bloco.some(el => el.textContent && el.textContent.toLowerCase().includes(termo));
            if (contem && !titulo.classList.contains('aberto')) titulo.click();
        });
        section.querySelectorAll('.comentarios-toggle').forEach(toggle => {
            const grupo = [toggle];
            let el = toggle.nextElementSibling;
            while (el && !['H2','H3','H4','H5','H6'].includes(el.tagName)) { grupo.push(el); el = el.nextElementSibling; }
            if (grupo.some(item => item.textContent.toLowerCase().includes(termo)) && !toggle.classList.contains('aberto')) toggle.click();
        });
    };
    document.addEventListener('conteudoMateriasPronto', () => {
        inicializarSanfonas();
        if (typeof atualizarResumosAutomaticamente === 'function') atualizarResumosAutomaticamente();
    });
})();
