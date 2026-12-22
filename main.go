package main

import (
	"embed"
	"fmt"
	"io/fs"
	"log"
	"net"
	"net/http"
	"runtime"

	webview "github.com/webview/webview_go"
)

//go:embed web/*
var webFiles embed.FS

func main() {
	// Extrai a subpasta "web" do embed.FS para servir na raiz "/"
	subFS, err := fs.Sub(webFiles, "web")
	if err != nil {
		log.Fatalf("erro ao carregar arquivos embutidos: %v", err)
	}

	// Inicia um servidor local em uma porta livre
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		log.Fatalf("erro ao iniciar servidor local: %v", err)
	}
	defer listener.Close()

	mux := http.NewServeMux()
	mux.Handle("/", http.FileServer(http.FS(subFS)))

	go func() {
		if err := http.Serve(listener, mux); err != nil {
			log.Printf("servidor encerrado: %v", err)
		}
	}()

	url := fmt.Sprintf("http://%s", listener.Addr().String())

	// Cria a janela WebView
	w := webview.New(false)
	defer w.Destroy()

	w.SetTitle("Estúdio de Crachás")
	w.SetSize(1440, 920, webview.HintNone)

	// Ponte opcional para o frontend detectar que está rodando no executável Go
	w.Bind("goAppInfo", func() map[string]string {
		return map[string]string{
			"plataforma": runtime.GOOS,
			"modo":       "desktop",
		}
	})

	w.Navigate(url)
	w.Run()
}
