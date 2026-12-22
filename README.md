<div align="center">
  <img src="web/favicon.svg" alt="Ícone do Estúdio de Crachás" width="64">
  <h1>Estúdio de Crachás</h1>
  <p><i>Aplicativo desktop local para criar, personalizar e imprimir crachás.</i></p>
  <img src="https://img.shields.io/badge/Go-1.21%2B-1D6FA5?style=for-the-badge&logo=go&logoColor=EBF3FA&labelColor=0F2B46" alt="Go 1.21 ou superior">
  <img src="https://img.shields.io/badge/Desktop-webview__go-1D6FA5?style=for-the-badge&labelColor=0F2B46" alt="Aplicativo desktop com webview_go">
  <img src="https://img.shields.io/badge/Dados-Locais-1D6FA5?style=for-the-badge&labelColor=0F2B46" alt="Dados locais">
</div>

O Estúdio de Crachás foi feito para facilitar a criação e impressão diária de crachás. Não inclui contas, controle de equipes ou cadastro central de funcionários.

> As imagens e marcas Grupo Horizonte que acompanham o projeto são exemplos demonstrativos. Elas não são uma identidade obrigatória: personalize o crachá com as cores, o logo e o verso da sua organização.

## Índice

- [Funcionalidades](#funcionalidades)
- [Privacidade e armazenamento](#privacidade-e-armazenamento)
- [Baixar e executar no Linux](#baixar-e-executar-no-linux)
- [Compilar o aplicativo](#compilar-o-aplicativo)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Tecnologias](#tecnologias)

## Funcionalidades

- Criar crachás individualmente ou importar uma lista em CSV, com associação de colunas.
- Personalizar cores, tipografia, nome e logo da organização, orientação e campos visíveis.
- Adicionar até dois campos extras e escolher entre estilos visuais.
- Personalizar o verso com texto ou uma imagem própria. Há também uma arte demonstrativa opcional.
- Conferir a prévia de frente e verso, montar uma fila temporária e imprimir em A4 ou salvar como PDF pelo diálogo de impressão.

A importação aceita CSV. Arquivos XLSX não são suportados nesta versão.

## Privacidade e armazenamento

O aplicativo não tem login, contas, banco de dados de funcionários, sincronização ou envio de dados para um serviço remoto. Os dados das pessoas e a fila de impressão ficam na memória durante a sessão e são descartados ao fechar o aplicativo. O arquivo CSV é lido localmente.

As preferências visuais e os modelos salvos ficam no armazenamento local do navegador neste dispositivo. Podem incluir cores, logo e imagem de verso, mas não incluem os dados pessoais dos crachás colocados na fila.

## Baixar e executar no Linux

O projeto fornece o código-fonte. O arquivo `.exe` é destinado ao Windows; no Linux, compile uma versão nativa seguindo as instruções abaixo. Ainda não há um pacote Linux pré-compilado neste projeto.

### 1. Baixar o código-fonte

Você pode clonar o repositório pelo terminal:

```bash
git clone https://github.com/DanielNathalia/Gerador-de-Cracha.git
cd Gerador-de-Cracha
```

Ou abra o [repositório no GitHub](https://github.com/DanielNathalia/Gerador-de-Cracha), selecione **Code → Download ZIP**, extraia o arquivo e abra um terminal dentro da pasta extraída.

### 2. Instalar os pré-requisitos

É necessário ter Go 1.21 ou superior. Confira a versão instalada com `go version`. Se precisar, baixe o Go para Linux na página oficial [go.dev/dl](https://go.dev/dl/) e siga o [guia oficial de instalação](https://go.dev/doc/install).

No Ubuntu 22.04 (Jammy), instale as ferramentas nativas usadas pela janela do aplicativo:

```bash
sudo apt update
sudo apt install -y git build-essential pkg-config libgtk-3-dev libwebkit2gtk-4.0-dev
```

O projeto usa `webview_go`, que solicita as bibliotecas `gtk+-3.0` e `webkit2gtk-4.0` no Linux. Você pode conferir se estão disponíveis antes de executar:

```bash
pkg-config --modversion gtk+-3.0 webkit2gtk-4.0
```

### 3. Abrir o aplicativo

Na pasta do projeto, execute:

```bash
go run .
```

O Go baixa as dependências do módulo na primeira execução. O aplicativo abre uma janela desktop local.

### Compatibilidade com Ubuntu 24.04

O Ubuntu 24.04 fornece WebKitGTK 4.1, enquanto a versão atual de `webview_go` usada pelo projeto solicita WebKitGTK 4.0. Por isso, instalar apenas `libwebkit2gtk-4.1-dev` não atende essa dependência. Para compilar no Ubuntu 24.04, será necessário atualizar ou adaptar a integração `webview_go` do projeto.

A disponibilidade dos pacotes pode variar em outras distribuições Linux. Consulte os nomes de GTK e WebKitGTK exigidos pelo pacote disponível no seu sistema.

## Compilar o aplicativo

Para gerar um binário Linux na pasta do projeto:

```bash
go build -o gerador-crachas .
```

Execute-o com:

```bash
./gerador-crachas
```

Esse comando cria um binário para o Linux e a arquitetura em que a compilação foi executada; não cria um `.exe` para Windows.

## Estrutura do projeto

| Caminho | Conteúdo |
| --- | --- |
| `main.go` | Janela desktop e servidor local que entrega a interface em `127.0.0.1`. |
| `web/` | Interface em HTML, CSS e JavaScript. |
| `web/assets/examples/` | Imagens de demonstração opcionais. |
| `scripts/` | Utilitários auxiliares para ativos; não são necessários para usar o aplicativo. |
| `go.mod` e `go.sum` | Versão do Go e dependências do projeto. |

## Tecnologias

- Go 1.21 ou superior e `webview_go` para a aplicação desktop.
- HTML, CSS e JavaScript para a interface.
- CSV local para importação em lote.
