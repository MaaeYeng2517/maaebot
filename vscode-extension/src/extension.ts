import * as vscode from 'vscode';
import { exec } from 'child_process';
import * as util from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = util.promisify(exec);

export function activate(context: vscode.ExtensionContext) {
    console.log('MaaeBot Code Editor Extension is now active!');

    let openCodeEditor = vscode.commands.registerCommand('maaebot.openCodeEditor', () => {
        MaaeBotCodePanel.createOrShow();
    });

    let createNewFile = vscode.commands.registerCommand('maaebot.createNewFile', async () => {
        const fileName = await vscode.window.showInputBox({ prompt: 'Enter file name' });
        if (fileName) {
            const workspacePath = vscode.workspace.workspaceFolders?.[0].uri.fsPath || '';
            const filePath = path.join(workspacePath, fileName);
            fs.writeFileSync(filePath, '');
            vscode.window.showInformationMessage(`Created: ${fileName}`);
        }
    });

    let openFileQuick = vscode.commands.registerCommand('maaebot.openFileQuick', async () => {
        const files = await vscode.workspace.findFiles('*.{ts,js,py,html,css,json,md}', '**/node_modules/**');
        const selected = await vscode.window.showQuickPick(files.map(f => f.fsPath.split('/').pop() || ''), { placeHolder: 'Select file to open' });
        if (selected) {
            const file = files.find(f => f.fsPath.endsWith(selected));
            if (file) vscode.window.showTextDocument(await vscode.workspace.openTextDocument(file));
        }
    });

    let runCode = vscode.commands.registerCommand('maaebot.runCode', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return vscode.window.showErrorMessage('No active editor');
        const doc = editor.document;
        const ext = path.extname(doc.fileName);
        const commands: Record<string, string> = { '.ts': `tsc ${doc.fileName}`, '.js': `node ${doc.fileName}`, '.py': `python3 ${doc.fileName}` };
        if (commands[ext]) {
            const terminal = vscode.window.createTerminal('Code Runner');
            terminal.show();
            terminal.sendText(commands[ext]);
        } else {
            vscode.window.showWarningMessage(`No runner for ${ext} files`);
        }
    });

    context.subscriptions.push(openCodeEditor, createNewFile, openFileQuick, runCode);

    if (vscode.window.registerWebviewViewProvider) {
        vscode.window.registerWebviewViewProvider('maaebot.chatView', new MaaeBotCodeViewProvider());
    }
}

class MaaeBotCodePanel {
    public static currentPanel: MaaeBotCodePanel | undefined;
    public static readonly viewType = 'maaebot.code';
    private readonly _panel: vscode.WebviewPanel;
    private _disposables: vscode.Disposable[] = [];

    public static createOrShow() {
        const column = vscode.window.activeTextEditor?.viewColumn;
        if (MaaeBotCodePanel.currentPanel) {
            MaaeBotCodePanel.currentPanel._panel.reveal(column);
            return;
        }
        const panel = vscode.window.createWebviewPanel(MaaeBotCodePanel.viewType, 'MaaeBot Code Editor', column || vscode.ViewColumn.One, { enableScripts: true });
        MaaeBotCodePanel.currentPanel = new MaaeBotCodePanel(panel);
    }

    private constructor(panel: vscode.WebviewPanel) {
        this._panel = panel;
        this._panel.webview.html = this._getHtml();
        this._panel.webview.onDidReceiveMessage(async msg => {
            const workspacePath = vscode.workspace.workspaceFolders?.[0].uri.fsPath || '';
            if (msg.command === 'listFiles') {
                const files = fs.readdirSync(workspacePath).filter(f => !f.startsWith('.') && f !== 'node_modules');
                this._panel.webview.postMessage({ type: 'files', list: files });
            } else if (msg.command === 'openFile') {
                const content = fs.readFileSync(path.join(workspacePath, msg.file), 'utf-8');
                this._panel.webview.postMessage({ type: 'fileContent', file: msg.file, content });
            } else if (msg.command === 'saveFile') {
                fs.writeFileSync(path.join(workspacePath, msg.file), msg.content);
                vscode.window.showInformationMessage(`Saved: ${msg.file}`);
            } else if (msg.command === 'runCmd') {
                try {
                    const { stdout } = await execAsync(msg.text, { shell: '/bin/zsh', cwd: workspacePath });
                    this._panel.webview.postMessage({ type: 'cmdOutput', text: stdout || 'OK' });
                } catch (e: any) {
                    this._panel.webview.postMessage({ type: 'cmdOutput', text: e.message });
                }
            }
        });
        this._panel.onDidDispose(() => this.dispose());
    }

    private _getHtml() {
        return `<!DOCTYPE html>
<html style="height:100%;margin:0">
<body style="height:100%;display:flex;margin:0;font-family:system-ui">
<div style="width:200px;background:#1e1e1e;color:#fff;padding:10px;overflow-y:auto">
<h4 style="margin:0 0 10px">📁 Files</h4><div id="fileList"></div>
<button onclick="refreshFiles()" style="width:100%;margin-top:10px;padding:5px">Refresh</button>
</div>
<div style="flex:1;display:flex;flex-direction:column">
<div style="background:#2d2d2d;padding:8px;color:#fff">
<span id="fileName">untitled</span>
<button onclick="saveFile()" style="float:right;padding:4px 12px">💾 Save</button>
<button onclick="runCmd()" style="float:right;padding:4px 12px;margin-right:5px">▶ Run</button>
</div>
<textarea id="editor" style="flex:1;background:#1e1e1e;color:#d4d4d4;border:none;padding:15px;font-family:monospace;font-size:14px;outline:none" spellcheck="false" placeholder="// Write your code here..."></textarea>
<div id="terminal" style="height:120px;background:#000;color:#0f0;padding:10px;overflow-y:auto;font-family:monospace;font-size:12px"></div>
</div>
<script>
let currentFile='';
const vscode=acquireVsCodeApi();
vscode.postMessage({command:'listFiles'});
function refreshFiles(){vscode.postMessage({command:'listFiles'})}
function saveFile(){if(currentFile)vscode.postMessage({command:'saveFile',file:currentFile,content:document.getElementById('editor').value})}
function runCmd(){const cmd=prompt('Command:');if(cmd)vscode.postMessage({command:'runCmd',text:cmd})}
window.addEventListener('message',e=>{
const d=e.data;
if(d.type==='files'){document.getElementById('fileList').innerHTML=d.list.map(f=>'<div onclick="openFile(\\''+f+'\\')" style="padding:4px 8px;cursor:pointer;border-radius:4px;margin:2px 0">'+f+'</div>').join('')}
if(d.type==='fileContent'){currentFile=d.file;document.getElementById('fileName').textContent=d.file;document.getElementById('editor').value=d.content}
if(d.type==='cmdOutput'){document.getElementById('terminal').innerHTML+='$ '+d.text+'<br>'}
});
function openFile(f){vscode.postMessage({command:'openFile',file:f})}
</script>
</body></html>`;
    }

    public dispose() { MaaeBotCodePanel.currentPanel = undefined; this._panel.dispose(); this._disposables.forEach(d=>d.dispose()); }
}

class MaaeBotCodeViewProvider implements vscode.WebviewViewProvider {
    resolveWebviewView(view: vscode.WebviewView) {
        view.webview.html = `<!DOCTYPE html><html><body style="padding:10px;font-family:system-ui">
<h4>MaaeBot Quick Actions</h4>
<button onclick="vscode.postMessage({command:'newFile'})" style="width:100%;padding:8px;margin:4px 0">📄 New File</button>
<button onclick="vscode.postMessage({command:'openEditor'})" style="width:100%;padding:8px;margin:4px 0">💻 Code Editor</button>
<button onclick="vscode.postMessage({command:'runCmd'})" style="width:100%;padding:8px;margin:4px 0">⚡ Run Command</button>
</body></html>`;
    }
}

export function deactivate() {}
