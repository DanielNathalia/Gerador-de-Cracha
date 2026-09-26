package main

import (
	_ "embed"

	webview "github.com/webview/webview_go"
)

//go:embed CrachaRVC.html
var conteudoHTML string

func main() {
	w := webview.New(false)
	defer w.Destroy()

	applyWindowIcon(w)

	w.SetTitle("Gerador de Crachás")
	w.SetSize(1200, 800, webview.HintNone)
	w.SetHtml(conteudoHTML)

	w.Run()
}
