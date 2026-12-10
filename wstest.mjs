import WebSocket from 'ws';
import { spawn } from 'node:child_process';
const child = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: '8801', DATA_DIR: '/tmp/moat-ws-test' }, stdio: 'inherit' });
await new Promise(r=>setTimeout(r,2500));
const ws = new WebSocket('ws://127.0.0.1:8801/ws');
const seen = [];
ws.on('open', ()=>{ ws.send(JSON.stringify({type:'mini_browser_subscribe',data:{sessionId:'main'}})); });
ws.on('message', (raw)=>{
  const m = JSON.parse(raw.toString());
  if (!seen.includes(m.type)) { seen.push(m.type); console.log('MSG', m.type, m.type==='mini_browser_state' ? m.data.status : ''); }
  if (m.type==='mini_browser_state' && m.data.status==='ready') {
    ws.send(JSON.stringify({type:'mini_browser_navigate',data:{sessionId:'main',url:'https://example.com'}}));
  }
  if (m.type==='mini_browser_nav_result') {
    setTimeout(()=>{ console.log('FINAL', seen.join(', ')); ws.close(); child.kill(); process.exit(0); }, 500);
  }
});
setTimeout(()=>{ console.log('TIMEOUT', seen.join(', ')); ws.close(); child.kill(); process.exit(1); }, 40000);
