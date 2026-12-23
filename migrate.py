from pathlib import Path
import re

root = Path('.')
index_path = root / 'index.html'
s = index_path.read_text(encoding='utf-8')

# Remove o bloqueio artificial de zoom.
s = s.replace('width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no',
              'width=device-width, initial-scale=1.0')

# Localiza e extrai as seis seções de matérias, respeitando sections aninhadas.
starts = list(re.finditer(r'<section\b[^>]*\bid="(psicologiaforense|pericia|avaliacaopsi|psicofarmacologia|psicanalise|concursos)"[^>]*>', s, re.I))
sections = []
for m in starts:
    depth = 0
    tag_re = re.compile(r'</?section\b[^>]*>', re.I)
    end = None
    for t in tag_re.finditer(s, m.start()):
        if t.group(0).startswith('</'):
            depth -= 1
            if depth == 0:
                end = t.end()
                break
        else:
            depth += 1
    if end is None:
        raise RuntimeError(f'Seção não fechada: {m.group(1)}')
    sections.append((m.group(1), m.start(), end, s[m.start():end]))

# Aplica correções jurídicas no conteúdo separado.
replacements = {
    'Lesão Grave (§ 1º) - pena de 1 a 50 anos': 'Lesão Grave (§ 1º) - pena de 1 a 5 anos',
    'Lei 14.144/2021': 'Lei 14.155/2021',
    'Separação dos Poderes (Art. 3º)': 'Separação dos Poderes (Art. 2º)',
    'Brasileiro nato: nunca pode ser extraditado, em hipótese alguma': 'Brasileiro nato: não pode ser extraditado, mas pode ser entregue ao Tribunal Penal Internacional (TPI), pois entrega não se confunde com extradição',
    'Brasileiro nato: NUNCA será extraditado': 'Brasileiro nato: não pode ser extraditado, mas pode ser entregue ao Tribunal Penal Internacional (TPI)',
    'logo, o brasileiro nato não pode ser entregue ao TPI': 'logo, o brasileiro nato pode ser entregue ao TPI, pois entrega não se confunde com extradição',
}

content_dir = root / 'content'
content_dir.mkdir(exist_ok=True)
for sid, _, _, block in sections:
    for old, new in replacements.items():
        block = block.replace(old, new)
    # Corrige a primeira tabela de psicoses: quatro textos estavam em <tr> em vez de <td>.
    broken = '''<tr class="tabeladados">
                        <tr class="linhadados">Delirium</tr>
                        <tr class="linhadados">Agudo, flutuante</tr>
                        <tr class="linhadados">Confusão, desatenção, alucinações visuais</tr>
                        <tr class="linhadados">Consciência rebaixada, causa orgânica</tr>
                        </tr>'''
    fixed = '''<tr class="tabeladados">
                            <td class="linhadados">Delirium</td>
                            <td class="linhadados">Agudo, flutuante</td>
                            <td class="linhadados">Confusão, desatenção, alucinações visuais</td>
                            <td class="linhadados">Consciência rebaixada, causa orgânica</td>
                        </tr>'''
    block = block.replace(broken, fixed)
    # Corrige também as duas linhas equivalentes na tabela de transtorno de pânico.
    block = block.replace('<tr class="tabeladados">Ataque noturno</tr>',
                          '<tr class="tabeladados"><td class="linhadados">Ataque noturno</td><td class="linhadados">Pode ocorrer durante o sono (ataque de pânico noturno) - desperta abruptamente com sintomas intensos</td></tr>')
    block = block.replace('''<tr class="tabeladados">Pode ocorrer durante o sono (ataque de pânico noturno) - desperta
                            abruptamente com sintomas intensos</tr>''', '')
    (content_dir / f'{sid}.html').write_text(block + '\n', encoding='utf-8')

# Substitui os blocos por um ponto de carregamento; mantém o home-resumo no index.
for sid, start, end, _ in reversed(sections):
    placeholder = f'\n            <div id="materia-{sid}" class="materia-placeholder" data-materia="{sid}"></div>\n'
    s = s[:start] + placeholder + s[end:]

# Extrai o JavaScript geral e remove os scripts inline dessa posição.
marker = '    <!-- JAVASCRIPT GERAL -->'
marker_pos = s.find(marker)
if marker_pos < 0:
    raise RuntimeError('Marcador de JavaScript geral não encontrado')
first_script_start = s.find('<script>', marker_pos)
first_script_end = s.find('</script>', first_script_start)
second_script_start = s.find('<script>', first_script_end)
second_script_end = s.find('</script>', second_script_start)
if min(first_script_start, first_script_end, second_script_start, second_script_end) < 0:
    raise RuntimeError('Scripts principais não encontrados')
main_js = s[first_script_start + len('<script>'):first_script_end]
accordion_js = s[second_script_start + len('<script>'):second_script_end]
s = s[:marker_pos] + s[second_script_end + len('</script>'):]
# O app.js é carregado no fim do body; ele injeta matérias antes de inicializar sanfonas e resumos.
s = s.replace('</body>', '    <script src="app.js" defer></script>\n</body>')
index_path.write_text(s, encoding='utf-8')

# Remove o contador concorrente de medalhas e seus eventos, preservando apenas a contagem derivada do histórico.
main_js = re.sub(r'\n\s*// Função para salvar as medalhas na nuvem.*?\n\s*// --- FIM MEDALHAS CONCORRENTES ---', '\n', main_js, flags=re.S)
# A versão atual não tinha o marcador de fim; remove pelo intervalo conhecido.
main_js = re.sub(r'\n\s*// Função para salvar as medalhas na nuvem.*?\n\s*</script>\s*$', '\n', main_js, flags=re.S)
# Segurança adicional: corta qualquer bloco residual do contador concorrente.
main_js = re.sub(r'\n\s*// Função para salvar as medalhas na nuvem.*?\n\s*document\.addEventListener\([\s\S]*?\n\s*\}\);\s*$', '\n', main_js, flags=re.S)
# Busca robusta: textContent inclui conteúdo oculto; a seção e os comentários relevantes são abertos.
main_js = main_js.replace('section.innerText.toLowerCase().includes(input)', 'section.textContent.toLowerCase().includes(input)')
main_js = main_js.replace('''section.style.display = "block"; // Força a exibição da matéria para o cálculo da rolagem funcionar
                        section.style.border = "2px solid #F5D742";''', '''section.style.display = "block";
                        section.style.border = "2px solid #F5D742";
                        abrirSanfonaDoResultado(section, input);''')
# Retira chamadas a possíveis funções concorrentes restantes.
for name in ['salvarMedalhasNuvem', 'renderizarMedalhasNaTela', 'atualizarTotalMedalhas', 'carregarMedalhas']:
    main_js = re.sub(r'\n\s*(?:async\s+)?function\s+' + name + r'\b[\s\S]*?\n\s*\}', '', main_js, count=1)
main_js = re.sub(r'\n\s*window\.addEventListener\([\'\"](?:DOMContentLoaded|firebasePronto)[\'\"],\s*carregarMedalhas\);', '', main_js)
main_js = re.sub(r'\n\s*// Aciona a adição/remoção ao clicar no dia[\s\S]*?\n\s*\}\);', '', main_js)

# Ajuste para conteúdo assíncrono: dispara o resumo explicitamente após a carga.
main_js += '''\n\n// Conteúdos de matérias são carregados separadamente para reduzir o HTML inicial.\nasync function carregarConteudosDasMaterias() {\n    const placeholders = document.querySelectorAll('[data-materia]');\n    await Promise.all(Array.from(placeholders).map(async (placeholder) => {\n        const id = placeholder.dataset.materia;\n        const resposta = await fetch(`content/${id}.html`);\n        if (!resposta.ok) throw new Error(`Não foi possível carregar a matéria ${id}`);\n        placeholder.outerHTML = await resposta.text();\n    }));\n    document.dispatchEvent(new Event('conteudoMateriasPronto'));\n}\n\nif ('serviceWorker' in navigator) {\n    window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(err => console.warn('Service worker indisponível:', err)));\n}\n\ncarregarConteudosDasMaterias().catch(err => {\n    console.error('Erro ao carregar as matérias:', err);\n    document.dispatchEvent(new Event('conteudoMateriasPronto'));\n});\n'''
(root / 'app.js').write_text(main_js.strip() + '\n', encoding='utf-8')

# Reescreve o módulo de sanfonas com inicialização após o carregamento das matérias.
accordion = '''(function () {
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
            const bloco = [titulo, ...Array.from(titulo.parentElement.children)];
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
'''
(root / 'accordion.js').write_text(accordion, encoding='utf-8')
# app.js carrega o módulo da sanfona antes do conteúdo; o evento é disparado depois do fetch.
(root / 'app.js').write_text("const sanfonaScript = document.createElement('script');\nsanfonaScript.src = 'accordion.js';\ndocument.head.appendChild(sanfonaScript);\n" + main_js.strip() + '\n', encoding='utf-8')

print('Migração concluída:', ', '.join(sid for sid, *_ in sections))
