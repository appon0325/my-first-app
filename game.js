const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
let keys = {};
let game;

class Player{
  constructor(){
    this.w=32; this.h=48;
    this.x=80; this.y=H-120-this.h; this.vx=0; this.vy=0;
    this.g=0.8; this.jumpPower=-14; this.onGround=false;
    this.color='#ff4757';
  }
  update(){
    this.vy += this.g; this.y += this.vy; this.x += this.vx;
    if(this.y + this.h > H - 40){ this.y = H-40 - this.h; this.vy=0; this.onGround=true; }
    else this.onGround=false;
    // simple horizontal control
    if(keys['ArrowLeft']) this.x -= 4;
    if(keys['ArrowRight']) this.x += 4;
    this.x = Math.max(0, Math.min(W - this.w, this.x));
  }
  jump(){ if(this.onGround){ this.vy = this.jumpPower; this.onGround=false; }}
  draw(){ ctx.fillStyle=this.color; ctx.fillRect(this.x,this.y,this.w,this.h); }
}

class Platform{
  constructor(x,y,w){ this.x=x; this.y=y; this.w=w; this.h=12; this.color='#2d6a4f'; }
  update(speed){ this.x -= speed; }
  draw(){ ctx.fillStyle=this.color; ctx.fillRect(this.x,this.y,this.w,this.h); }
}

class Enemy{
  constructor(x,y){ this.x=x; this.y=y; this.w=28; this.h=28; this.color='#222f3e'; }
  update(speed){ this.x -= speed+1.5; }
  draw(){ ctx.fillStyle=this.color; ctx.fillRect(this.x,this.y,this.w,this.h); }
}

class Game{
  constructor(){
    this.player = new Player();
    this.platforms = [];
    this.enemies = [];
    this.scrollSpeed = 3.2;
    this.spawnTimer = 0;
    this.score = 0;
    this.running = true;
    this.highScore = 0;
  }
  reset(){ this.player = new Player(); this.platforms=[]; this.enemies=[]; this.spawnTimer=0; this.score=0; this.running=true; }
  spawn(){
    // ensure ground platform exists
    if(this.platforms.length===0) this.platforms.push(new Platform(0,H-40,W*2));
    this.spawnTimer++;
    if(this.spawnTimer % 90 === 0){
      // random platform
      const pw = 100 + Math.random()*140;
      const py = H - 120 - Math.random()*160;
      this.platforms.push(new Platform(W + 40, py, pw));
      // maybe spawn enemy on platform
      if(Math.random() < 0.5) this.enemies.push(new Enemy(W + 80, py - 28));
    }
  }
  update(){
    if(!this.running) return;
    this.spawn();
    this.player.update();
    // update platforms and enemies
    this.platforms.forEach(p=>p.update(this.scrollSpeed));
    this.platforms = this.platforms.filter(p=>p.x + p.w > -50);
    this.enemies.forEach(e=>e.update(this.scrollSpeed));
    this.enemies = this.enemies.filter(e=>e.x + e.w > -50);

    // player-platform simple collision (standing)
    this.platforms.forEach(p=>{
      if(this.player.x + this.player.w > p.x && this.player.x < p.x + p.w){
        if(this.player.y + this.player.h <= p.y + 10 && this.player.y + this.player.h + this.player.vy >= p.y){
          this.player.y = p.y - this.player.h; this.player.vy = 0; this.player.onGround = true;
        }
      }
    });

    // enemy collision -> game over
    for(let e of this.enemies){
      if(this.player.x < e.x + e.w && this.player.x + this.player.w > e.x && this.player.y < e.y + e.h && this.player.y + this.player.h > e.y){
        this.running = false; this.highScore = Math.max(this.highScore, Math.floor(this.score));
      }
    }

    // fall below screen -> game over
    if(this.player.y > H + 100) this.running = false;

    // score increases with time
    this.score += 0.03;
  }
  draw(){
    // sky
    ctx.clearRect(0,0,W,H);
    // parallax ground
    ctx.fillStyle='#6c5ce7'; ctx.fillRect(0,H-40,W,40);
    // draw platforms
    this.platforms.forEach(p=>p.draw());
    // draw enemies
    this.enemies.forEach(e=>e.draw());
    // player
    this.player.draw();
    // HUD
    ctx.fillStyle='#fff'; ctx.font='18px sans-serif'; ctx.fillText('Score: '+Math.floor(this.score),12,26);
    ctx.fillText('High: '+Math.floor(this.highScore),12,46);
    if(!this.running){ ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(W/2-160,H/2-60,320,120); ctx.fillStyle='#fff'; ctx.font='20px sans-serif'; ctx.fillText('Game Over',W/2-60,H/2-10); ctx.font='14px sans-serif'; ctx.fillText('Rキーでリスタート',W/2-55,H/2+20); }
  }
}

// input
window.addEventListener('keydown', e=>{ keys[e.key]=true; if(e.key===' '||e.code==='Space') game.player.jump(); if(e.key==='r' || e.key==='R'){ if(!game.running) game.reset(); } });
window.addEventListener('keyup', e=>{ keys[e.key]=false; });

// init
function loop(){ game.update(); game.draw(); requestAnimationFrame(loop); }
function init(){ game = new Game(); loop(); }
init();

// expose for debugging
window.game = ()=>game;
