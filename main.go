package main

import (
	"github.com/webview/webview_go"
)

func main() {
	// Cria a janela: debug (false), tamanho (1200x800) e título
	w := webview.New(false)
	defer w.Destroy()

	w.SetTitle("Gerador de Crachás")
	w.SetSize(1200, 800, webview.HintNone)

	// Carrega o arquivo HTML local
	w.Navigate("file://" + getAbsolutePath("CrachaRVC.html"))

	w.Run()
}