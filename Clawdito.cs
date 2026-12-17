// Lanzador de Clawdito: abre app\ con el Electron instalado en app\node_modules.
// Se compila con: C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /target:winexe /win32icon:clawdito.ico /out:Clawdito.exe Clawdito.cs
using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

static class Clawdito {
    static int Main(string[] args) {
        bool probar = args.Length > 0 && args[0] == "--probar"; // revisa todo sin abrir nada
        string app = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "app");
        string exe = Path.Combine(app, @"node_modules\electron\dist\electron.exe");
        if (!File.Exists(exe) || !File.Exists(Path.Combine(app, "main.js")))
            return Aviso(probar, 2, "Falta instalar Clawdito.\n\nAbre una consola en la carpeta «app» y corre: npm install\nEste .exe debe quedar junto a la carpeta «app».");
        foreach (Process p in Process.GetProcessesByName("electron")) {
            try {
                if (string.Equals(p.MainModule.FileName, exe, StringComparison.OrdinalIgnoreCase))
                    return Aviso(probar, 3, "Clawdito ya está abierto.\n\nSi no lo ves, presiona Ctrl+Alt+K.");
            } catch (Exception) { } // proceso de otro usuario o que se acaba de cerrar
        }
        if (probar) return 0;
        ProcessStartInfo i = new ProcessStartInfo(exe, ".");
        i.WorkingDirectory = app; i.UseShellExecute = false;
        i.EnvironmentVariables.Remove("ELECTRON_RUN_AS_NODE");
        try { Process.Start(i); return 0; }
        catch (Exception e) { return Aviso(probar, 1, "No se pudo abrir Clawdito:\n" + e.Message); }
    }
    static int Aviso(bool probar, int codigo, string texto) {
        if (!probar) MessageBox.Show(texto, "Clawdito", MessageBoxButtons.OK, MessageBoxIcon.Information);
        return codigo;
    }
}
