import * as monaco from 'monaco-editor';
import loader from '@monaco-editor/loader';
import katex from 'katex';

const editorDiv = document.getElementById('editor')!;
const previewDiv = document.getElementById('preview')!;

// 加载 Monaco（因为 vite 默认不打包大文件）
loader.config({ paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.0/min/vs' } });

loader.init().then(monacoInstance => {
  const editor = monacoInstance.editor.create(editorDiv, {
    value: `\\sqrt{a^2 + b^2} = c\n\n\\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx = \\sqrt{\\pi}\n\n\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}`,
    language: 'latex',          // 先用 text 也行，后面可自定义
    theme: 'vs-light',
    fontSize: 15,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    automaticLayout: true,
  });

  // 实时更新预览
  const updatePreview = () => {
    const code = editor.getValue();
    let html = '';

    // 粗暴处理：把整段当成 display math 渲染（实际项目可分段）
    try {
      html = katex.renderToString(code, {
        throwOnError: false,
        displayMode: true,
      });
    } catch (err) {
      html = '<p style="color:red;">渲染出错：' + (err as any).message + '</p>';
    }

    previewDiv.innerHTML = html || '<p>输入 LaTeX 公式后会在这里实时显示</p>';
  };

  editor.onDidChangeModelContent(updatePreview);
  updatePreview(); // 初次渲染
  
  (window as any).loadTemplate = (id: number) => {
  let tpl = '';
  if (id === 1) tpl = '\\documentclass{article}\n\\begin{document}\nHello, letxt.com!\n\\end{document}';
  if (id === 2) tpl = '\\int_{0}^{1} x^2 \\, dx = \\left[ \\frac{x^3}{3} \\right]_{0}^{1} = \\frac{1}{3}';
  if (id === 3) tpl = '\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}';
  monaco.editor.getEditors()[0].setValue(tpl);
};
});