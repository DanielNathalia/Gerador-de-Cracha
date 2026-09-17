//go:build linux

package main

/*
#cgo pkg-config: gtk+-3.0
#include <gtk/gtk.h>
#include <stdlib.h>

static void set_window_icon(void *window, const char *filename) {
    if (window == NULL || filename == NULL) {
        return;
    }

    GError *error = NULL;
    gtk_window_set_icon_from_file(GTK_WINDOW(window), filename, &error);
    if (error != NULL) {
        g_error_free(error);
    }
}
*/
import "C"

import (
    _ "embed"
    "os"
    "path/filepath"
    "unsafe"

    "github.com/webview/webview_go"
)

//go:embed logo.png
var linuxIcon []byte

func applyWindowIcon(w webview.WebView) {
    iconPath := filepath.Join(os.TempDir(), "gerenciador-de-crachas-logo.png")
    if err := os.WriteFile(iconPath, linuxIcon, 0o644); err != nil {
        return
    }

    cIconPath := C.CString(iconPath)
    defer C.free(unsafe.Pointer(cIconPath))
    C.set_window_icon(w.Window(), cIconPath)
}
