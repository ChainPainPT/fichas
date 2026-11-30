import fs from 'fs';

const lines = [
  '@echo off',
  'title FichaCriativa 1º Ciclo',
  'cls',
  'echo ========================================================',
  'echo   FichaCriativa 1.º Ciclo - Servidor Local',
  'echo   Escola Basica da Lejana - Faro',
  'echo ========================================================',
  'echo.',
  'echo [1/3] A aceder a pasta do projeto...',
  'cd /d "c:\\Users\\ivo_l\\Documents\\fichas"',
  'echo.',
  'echo [2/3] A verificar se o servidor ja esta ativo...',
  'netstat -ano | findstr /C:":3000 " | findstr "LISTENING" >nul',
  'if %errorlevel% equ 0 (',
  '    echo       Servidor ja se encontra ativo na porta 3000.',
  ') else (',
  '    echo       A iniciar novo servidor da aplicacao...',
  '    start "FichaCriativa Servidor" /min cmd /c "npm run dev"',
  '    ping 127.0.0.1 -n 4 >nul',
  ')',
  'echo.',
  'echo [3/3] A abrir o navegador em http://localhost:3000...',
  'start "" "http://localhost:3000"',
  'echo.',
  'echo ========================================================',
  'echo   Sucesso! A aplicacao esta aberta no teu navegador.',
  'echo.',
  'echo   * Dica: Se quiseres abrir sem servidor, podes tambem',
  'echo     usar o ficheiro FichaCriativa_1Ciclo.html no Desktop.',
  'echo.',
  'echo   * Podes fechar esta janela a qualquer momento.',
  'echo ========================================================',
  'echo.',
  'pause'
];

const content = lines.join('\r\n') + '\r\n';

fs.writeFileSync('Iniciar_Fichas.bat', content, { encoding: 'ascii' });
fs.copyFileSync('Iniciar_Fichas.bat', 'C:/Users/ivo_l/Desktop/Iniciar_Fichas.bat');
console.log('Smart Iniciar_Fichas.bat created and copied to Desktop!');
