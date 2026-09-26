//go:build !linux

package main

import (
	webview "github.com/webview/webview_go"
)

func applyWindowIcon(w webview.WebView) {}
