
const API_URL = "https://praca-para-todos-api.onrender.com";

// Caminhos dos arquivos locais do PDF.
const PDF_URL = "assets/documentos/Checklist-Acessibilidade.pdf";
const PDF_PREVIEW_URL = "assets/images/checklist-preview.png";

// Elementos da página.
const lista = document.getElementById("biblioteca-lista");
const modal = document.getElementById("modal-visualizador");
const tituloModal = document.getElementById("modal-titulo");
const botaoFechar = document.getElementById("fechar-visualizador");

const viewerElemento = document.getElementById("autodesk-viewer");
const pdfViewer = document.getElementById("pdf-viewer");

let viewer = null;
let viewerInicializado = false;
let modelos = [];

/**
 * Cria o card do PDF.
 * Ele é inserido antes dos projetos DWG.
 */
function criarCardPDF() {
    const article = document.createElement("article");
    article.className = "card-material card-material-pdf";

    // Prévia da primeira página do PDF.
    const visualizacao = document.createElement("div");
    visualizacao.className = "visualizacao-material visualizacao-pdf";

    const imagem = document.createElement("img");
    imagem.src = PDF_PREVIEW_URL;
    imagem.alt = "Prévia da primeira página do Checklist de Acessibilidade em Praças Públicas";
    imagem.loading = "lazy";

    imagem.onerror = () => {
        imagem.remove();
        visualizacao.classList.add("sem-miniatura");

        const mensagem = document.createElement("span");
        mensagem.textContent = "Prévia do documento PDF";

        visualizacao.appendChild(mensagem);
    };

    visualizacao.appendChild(imagem);

    // Informações do documento.
    const informacoes = document.createElement("div");
    informacoes.className = "informacoes-material";

    const etiqueta = document.createElement("span");
    etiqueta.className = "tipo-material";
    etiqueta.textContent = "DOCUMENTO • PDF";

    const titulo = document.createElement("h2");
    titulo.textContent = "Checklist de Acessibilidade em Praças Públicas";

    const descricao = document.createElement("p");
    descricao.textContent =
        "Documento de referência para avaliação das condições de acessibilidade em praças públicas.";

    // Ações.
    const acoes = document.createElement("div");
    acoes.className = "acoes-material";

    const botaoVisualizar = document.createElement("button");
    botaoVisualizar.type = "button";
    botaoVisualizar.className = "botao botao-primario";
    botaoVisualizar.textContent = "Visualizar PDF";

    botaoVisualizar.addEventListener("click", abrirPDF);

    const linkDownload = document.createElement("a");
    linkDownload.className = "botao botao-secundario";
    linkDownload.href = PDF_URL;
    linkDownload.download = "Checklist-Acessibilidade.pdf";
    linkDownload.textContent = "Baixar PDF";

    acoes.append(botaoVisualizar, linkDownload);

    informacoes.append(
        etiqueta,
        titulo,
        descricao,
        acoes
    );

    article.append(
        visualizacao,
        informacoes
    );

    return article;
}

/**
 * Cria o card de cada projeto DWG.
 */
function criarCard(modelo) {
    const article = document.createElement("article");
    article.className = "card-material";

    // Área da miniatura.
    const visualizacao = document.createElement("div");
    visualizacao.className = "visualizacao-material";

    const imagem = document.createElement("img");

    imagem.src =
        `${API_URL}/api/models/${encodeURIComponent(modelo.id)}/thumbnail`;

    imagem.alt = `Pré-visualização de ${modelo.nome}`;
    imagem.loading = "lazy";

    imagem.onerror = () => {
        imagem.remove();
        visualizacao.classList.add("sem-miniatura");

        const mensagem = document.createElement("span");
        mensagem.textContent = "Prévia disponível ao abrir o projeto";

        visualizacao.appendChild(mensagem);
    };

    visualizacao.appendChild(imagem);

    // Informações do projeto.
    const informacoes = document.createElement("div");
    informacoes.className = "informacoes-material";

    const etiqueta = document.createElement("span");
    etiqueta.className = "tipo-material";
    etiqueta.textContent = "PROJETO TÉCNICO • DWG";

    const titulo = document.createElement("h2");
    titulo.textContent = modelo.nome;

    const descricao = document.createElement("p");
    descricao.textContent = modelo.descricao;

    // Botões.
    const acoes = document.createElement("div");
    acoes.className = "acoes-material";

    const botaoVisualizar = document.createElement("button");
    botaoVisualizar.type = "button";
    botaoVisualizar.className = "botao botao-primario";
    botaoVisualizar.textContent = "Visualizar projeto";

    botaoVisualizar.addEventListener("click", () => {
        abrirVisualizador(modelo);
    });

    const linkDownload = document.createElement("a");
    linkDownload.className = "botao botao-secundario";

    linkDownload.href =
        `${API_URL}/api/models/${encodeURIComponent(modelo.id)}/download`;

    linkDownload.textContent = "Baixar DWG";

    acoes.append(botaoVisualizar, linkDownload);

    informacoes.append(
        etiqueta,
        titulo,
        descricao,
        acoes
    );

    article.append(
        visualizacao,
        informacoes
    );

    return article;
}

/**
 * Carrega o PDF primeiro e, em seguida, os projetos DWG.
 */
async function carregarBiblioteca() {
    lista.replaceChildren();

    // O PDF aparece primeiro, independentemente da resposta da API.
    lista.appendChild(criarCardPDF());

    try {
        const resposta = await fetch(`${API_URL}/api/models`);

        if (!resposta.ok) {
            const detalhe = await resposta.text();
            throw new Error(`Erro ${resposta.status}: ${detalhe}`);
        }

        modelos = await resposta.json();

        if (!Array.isArray(modelos)) {
            throw new Error("A API não retornou uma lista válida de projetos.");
        }

        modelos.forEach(modelo => {
            lista.appendChild(criarCard(modelo));
        });

    } catch (erro) {
        console.error("Erro ao carregar projetos DWG:", erro);

        const mensagem = document.createElement("p");
        mensagem.className = "mensagem-erro";
        mensagem.textContent =
            "Não foi possível carregar os projetos técnicos. O documento PDF continua disponível.";

        lista.appendChild(mensagem);
    }
}

/**
 * Abre o modal.
 */
function abrirModal(titulo) {
    modal.classList.add("ativo");
    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-aberto");

    tituloModal.textContent = titulo;
}

/**
 * Abre o PDF no visualizador interno do navegador.
 */
function abrirPDF() {
    abrirModal("Checklist de Acessibilidade em Praças Públicas");

    // Esconde o Autodesk Viewer.
    viewerElemento.hidden = true;

    // Mostra o visualizador de PDF.
    pdfViewer.hidden = false;
    pdfViewer.src = `${PDF_URL}#toolbar=1&navpanes=0&view=FitH`;
}

/**
 * Obtém o token temporário para o Autodesk Viewer.
 */
async function obterToken() {
    const resposta = await fetch(`${API_URL}/api/token`);

    if (!resposta.ok) {
        const detalhe = await resposta.text();

        throw new Error(
            `Erro ao obter token: ${resposta.status} - ${detalhe}`
        );
    }

    return resposta.json();
}

/**
 * Inicializa o Autodesk Viewer.
 */
async function inicializarViewer() {
    if (viewerInicializado && viewer) {
        return;
    }

    if (!window.Autodesk || !Autodesk.Viewing) {
        throw new Error(
            "A biblioteca do Autodesk Viewer não foi carregada."
        );
    }

    await new Promise((resolve, reject) => {
        Autodesk.Viewing.Initializer(
            {
                env: "AutodeskProduction2",
                api: "streamingV2",
                language: "pt-BR",

                getAccessToken: async onTokenReady => {
                    try {
                        const dados = await obterToken();

                        onTokenReady(
                            dados.access_token,
                            dados.expires_in
                        );

                    } catch (erro) {
                        console.error(
                            "Erro ao obter token do Viewer:",
                            erro
                        );

                        reject(erro);
                    }
                }
            },

            () => {
                try {
                    if (!viewerElemento) {
                        throw new Error(
                            "Elemento autodesk-viewer não encontrado no HTML."
                        );
                    }

                    viewer = new Autodesk.Viewing.GuiViewer3D(
                        viewerElemento
                    );

                    const resultado = viewer.start();

                    if (resultado > 0) {
                        viewer = null;

                        throw new Error(
                            `Falha ao iniciar o Viewer. Código: ${resultado}`
                        );
                    }

                    viewerInicializado = true;
                    resolve();

                } catch (erro) {
                    reject(erro);
                }
            }
        );
    });
}

/**
 * Abre um projeto DWG no Autodesk Viewer.
 */
async function abrirVisualizador(modelo) {
    abrirModal(modelo.nome);

    // Mostra o Autodesk Viewer.
    pdfViewer.hidden = true;
    pdfViewer.src = "about:blank";

    viewerElemento.hidden = false;

    try {
        await inicializarViewer();

        // Aguarda o modal atualizar seu tamanho.
        await new Promise(resolve => {
            requestAnimationFrame(resolve);
        });

        viewer.resize();
        viewer.setLightPreset(0);

        // Remove o projeto anterior, se existir.
        if (viewer.model) {
            viewer.unloadModel(viewer.model);
        }

        // Carrega o documento Autodesk.
        const documento = await new Promise((resolve, reject) => {
            Autodesk.Viewing.Document.load(
                `urn:${modelo.urn}`,
                resolve,
                reject
            );
        });

        const raiz = documento.getRoot();
        const geometria = raiz.getDefaultGeometry();

        if (!geometria) {
            throw new Error(
                "Não foi encontrada uma geometria padrão para este projeto."
            );
        }

        await viewer.loadDocumentNode(
            documento,
            geometria
        );

        viewer.resize();

    } catch (erro) {
        console.error(
            `Erro ao abrir ${modelo.nome}:`,
            erro
        );

        const mensagem = erro?.message || String(erro);

        alert(
            `Não foi possível abrir ${modelo.nome}.\n\n` +
            `Detalhes: ${mensagem}\n\n` +
            "Consulte o Console (F12) para mais informações."
        );

        fecharVisualizador();
    }
}

/**
 * Fecha o modal e limpa os visualizadores.
 */
function fecharVisualizador() {
    modal.classList.remove("ativo");
    modal.setAttribute("aria-hidden", "true");

    document.body.classList.remove("modal-aberto");

    // Interrompe a exibição do PDF.
    pdfViewer.src = "about:blank";

    // Descarrega o projeto DWG.
    if (viewer && viewer.model) {
        viewer.unloadModel(viewer.model);
    }
}

/**
 * Eventos do modal.
 */
botaoFechar.addEventListener(
    "click",
    fecharVisualizador
);

modal.addEventListener("click", evento => {
    if (evento.target === modal) {
        fecharVisualizador();
    }
});

document.addEventListener("keydown", evento => {
    if (
        evento.key === "Escape" &&
        modal.classList.contains("ativo")
    ) {
        fecharVisualizador();
    }
});

// Inicia o carregamento da biblioteca.
carregarBiblioteca();
