package main

import (
	_ "embed"
	"github.com/webview/webview_go"
)

//go:embed CrachaRVC.html
var conteudoHTML string

func main() {
	// Cria a janela: debug (false)
	w := webview.New(false)
	defer w.Destroy()
	applyWindowIcon(w)

	w.SetTitle("Gerador de Crachás")
	w.SetSize(1200, 800, webview.HintNone)

	// Em vez de procurar o arquivo no computador, carrega o HTML embutido!
	w.SetHtml(conteudoHTML)

	w.Run()
}
