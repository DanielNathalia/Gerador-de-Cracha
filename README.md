# Gerador de Crachás — Grupo Rio Vermelho

Aplicativo desktop (Go + WebView) para gerar e imprimir crachás.

## Como rodar no Linux

### Opção recomendada: pacote .deb

O workflow do GitHub Actions gera um pacote `gerador-de-crachas_*_amd64.deb`
(artefato `pacote-deb-linux`). Ele já declara a dependência da WebKitGTK, então
o `apt` resolve e instala a biblioteca sozinho:

```bash
sudo apt install ./gerador-de-crachas_1.0.X_amd64.deb
```

Depois disso o app aparece no menu de aplicativos do sistema como
"Gerador de Crachás", e pode ser chamado direto pelo terminal com
`gerador-de-crachas`.

### Opção manual: binário solto

Se preferir rodar o binário (`Gerador_de_Crachas_linux`) sem instalar como
pacote, ele depende da biblioteca gráfica **WebKitGTK 4.1**, que precisa
estar instalada manualmente no sistema:

```bash
sudo apt install libwebkit2gtk-4.1-0
```

Sem esse pacote, o programa não abre e o sistema acusa a biblioteca
`libwebkit2gtk-4.1` como ausente.

### Por que essa versão especificamente?

O binário é compilado no GitHub Actions usando **Ubuntu 24.04**, que só
disponibiliza o WebKitGTK na versão 4.1 (a lib do próprio `webview_go`
declara depender da 4.0 pelo nome antigo, mas no workflow isso é resolvido
apontando o `pkg-config` para a 4.1 real — ver `.github/workflows/build.yml`).
Na prática, isso significa que o executável **só roda em distros que já têm
a WebKitGTK 4.1 disponível** (Ubuntu 24.04+, Debian 12+, Fedora recente,
etc. — todos cobertos pela `Depends:` do pacote `.deb`). Em distros mais
antigas que só têm a versão 4.0 (ex.: Ubuntu 22.04), nem o `.deb` resolve;
seria necessário compilar em uma imagem com WebKitGTK 4.0.

> **Nota sobre AppImage:** não geramos AppImage porque o WebKitGTK depende de
> processos auxiliares (`WebKitWebProcess`/`WebKitNetworkProcess`) fixados em
> um caminho absoluto definido na compilação, que as ferramentas de
> empacotamento de AppImage (`linuxdeploy-plugin-gtk`) não conseguem
> realocar — é uma limitação conhecida e sem solução dessas ferramentas.
> Um AppImage assim travaria justamente na máquina sem a lib já instalada,
> que é o cenário que ele deveria resolver. O `.deb` evita esse problema
> por completo, deixando o `apt` cuidar da dependência.

## Como rodar no Windows

Basta executar o `.exe` — todas as dependências gráficas do Windows já vêm
com o sistema operacional.

## Compilando você mesmo

```bash
go mod tidy
go build
```

No Linux, é necessário ter instalado antes: `build-essential`, `pkg-config`,
`libgtk-3-dev` e `libwebkit2gtk-4.1-dev` (veja o passo a passo completo em
`.github/workflows/build.yml`).
