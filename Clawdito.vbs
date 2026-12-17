' Abre Clawdito sin ventana de consola (doble clic)
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName) & "\app"
sh.Run """" & sh.CurrentDirectory & "\node_modules\electron\dist\electron.exe"" .", 0, False
