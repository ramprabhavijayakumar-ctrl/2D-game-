const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const levelLabel = document.getElementById("level");
const coinLabel = document.getElementById("coins");
const message = document.getElementById("message");

const W = canvas.width, H = canvas.height;
const keys = {};
let levelIndex = 0, collected = 0, won = false;
const player = { x: 35, y: 350, w: 28, h: 36, vx: 0, vy: 0, speed: 4, jump: 12, grounded: false };

const levels = [
  { platforms: [[0,410,800,40],[130,335,120,18],[300,275,120,18],[490,335,110,18]],
    coins: [[170,300],[340,240],[530,300]], door:[735,360,35,50], hazards:[[260,390,45,20]] },
  { platforms: [[0,410,800,40],[90,340,100,18],[250,290,110,18],[430,340,100,18],[600,270,100,18]],
    coins: [[125,305],[290,255],[470,305],[640,235]], door:[735,360,35,50], hazards:[[205,390,45,20],[520,390,45,20]] },
  { platforms: [[0,410,800,40],[150,350,90,18],[300,285,100,18],[470,220,100,18],[620,300,100,18]],
    coins: [[180,315],[330,250],[500,185],[660,265]], door:[735,360,35,50], hazards:[[260,390,55,20],[540,390,55,20]] },
  { platforms: [[0,410,800,40],[80,330,90,18],[220,260,90,18],[360,330,90,18],[500,250,90,18],[650,320,90,18]],
    coins: [[110,295],[250,225],[390,295],[530,215],[680,285]], door:[735,360,35,50], hazards:[[165,390,45,20],[430,390,45,20],[590,390,45,20]] },
  { platforms: [[0,410,800,40],[100,340,90,18],[250,280,90,18],[400,220,90,18],[550,280,90,18],[680,340,80,18]],
    coins: [[130,305],[280,245],[430,185],[580,245],[710,305]], door:[745,360,30,50], hazards:[[205,390,45,20],[470,390,45,20],[620,390,45,20]] }
];

function loadLevel() {
  const l = levels[levelIndex];
  player.x = 35; player.y = 350; player.vx = 0; player.vy = 0;
  collected = 0; won = false;
  l.coinTaken = l.coins.map(() => false);
  levelLabel.textContent = `Level: ${levelIndex + 1} / ${levels.length}`;
  updateCoins();
  message.textContent = "Collect every coin and reach the door!";
}
function updateCoins() {
  coinLabel.textContent = `Coins: ${collected} / ${levels[levelIndex].coins.length}`;
}
function overlap(a,b) {
  return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
}
function update() {
  if (won) return;
  const l = levels[levelIndex];
  player.vx = (keys.ArrowRight || keys.d || keys.D ? player.speed : 0) -
              (keys.ArrowLeft || keys.a || keys.A ? player.speed : 0);
  if ((keys.Space || keys.ArrowUp || keys.w || keys.W) && player.grounded) {
    player.vy = -player.jump; player.grounded = false;
  }
  player.vy += 0.55;
  player.x += player.vx;
  player.x = Math.max(0, Math.min(W-player.w, player.x));
  player.y += player.vy;
  player.grounded = false;
  for (const p of l.platforms) {
    const plat = {x:p[0],y:p[1],w:p[2],h:p[3]};
    if (overlap(player,plat) && player.vy >= 0 && player.y+player.h-player.vy <= plat.y+8) {
      player.y = plat.y-player.h; player.vy=0; player.grounded=true;
    }
  }
  for (const h of l.hazards) {
    if (overlap(player,{x:h[0],y:h[1],w:h[2],h:h[3]})) {
      message.textContent = "Oops! Try again.";
      player.x=35; player.y=350; player.vy=0;
    }
  }
  l.coins.forEach((c,i) => {
    if (!l.coinTaken[i] && overlap(player,{x:c[0]-10,y:c[1]-10,w:20,h:20})) {
      l.coinTaken[i]=true; collected++; updateCoins();
    }
  });
  if (collected === l.coins.length && overlap(player,{x:l.door[0],y:l.door[1],w:l.door[2],h:l.door[3]})) {
    if (levelIndex < levels.length-1) {
      levelIndex++; loadLevel();
    } else {
      won=true; message.textContent="🎉 Congratulations! You completed all 5 levels!";
    }
  }
  if (player.y > H+60) { player.x=35; player.y=350; player.vy=0; }
}
function draw() {
  const l=levels[levelIndex];
  ctx.clearRect(0,0,W,H);
  // clouds
  ctx.fillStyle="#ffffffaa";
  [[100,65],[330,90],[600,55]].forEach(([x,y])=>{
    ctx.beginPath(); ctx.arc(x,y,22,0,Math.PI*2); ctx.arc(x+25,y-8,28,0,Math.PI*2); ctx.arc(x+50,y,20,0,Math.PI*2); ctx.fill();
  });
  l.platforms.forEach(p=>{
    ctx.fillStyle="#287a45"; ctx.fillRect(p[0],p[1],p[2],p[3]);
    ctx.fillStyle="#53c76b"; ctx.fillRect(p[0],p[1],p[2],5);
  });
  l.hazards.forEach(h=>{
    ctx.fillStyle="#e94b3c"; ctx.fillRect(h[0],h[1],h[2],h[3]);
    ctx.fillStyle="#fff"; ctx.fillText("!",h[0]+h[2]/2-3,h[1]+15);
  });
  l.coins.forEach((c,i)=>{
    if(l.coinTaken[i]) return;
    ctx.fillStyle="#ffd43b"; ctx.beginPath(); ctx.arc(c[0],c[1],10,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle="#e39b00"; ctx.lineWidth=3; ctx.stroke();
  });
  ctx.fillStyle="#15803d"; ctx.fillRect(...l.door);
  ctx.fillStyle="#fff"; ctx.fillRect(l.door[0]+7,l.door[1]+15,5,5);
  ctx.fillStyle="#5b3fd6"; ctx.fillRect(player.x,player.y,player.w,player.h);
  ctx.fillStyle="#fff"; ctx.fillRect(player.x+18,player.y+8,5,5);
}
function loop(){ update(); draw(); requestAnimationFrame(loop); }
window.addEventListener("keydown",e=>{
  if(["ArrowLeft","ArrowRight","ArrowUp"," "].includes(e.key)) e.preventDefault();
  keys[e.key]=true;
});
window.addEventListener("keyup",e=>keys[e.key]=false);
document.getElementById("restart").addEventListener("click",()=>{levelIndex=0;loadLevel();});
loadLevel(); loop();
