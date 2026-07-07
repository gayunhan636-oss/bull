// ===============================
// School Survivor
// game.js - Part 1
// ===============================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const gameContainer = document.getElementById("gameContainer");
const startBtn = document.getElementById("startBtn");

const hpText = document.getElementById("hp");
const levelText = document.getElementById("level");
const timeText = document.getElementById("time");

const levelUpBox = document.getElementById("levelUp");
const gameOverBox = document.getElementById("gameOver");
const finalTime = document.getElementById("finalTime");

const skill1 = document.getElementById("skill1");
const skill2 = document.getElementById("skill2");
const skill3 = document.getElementById("skill3");

let keys = {};

let bullets = [];
let enemies = [];
let gems = [];

let gameRunning = false;

let lastTime = 0;
let delta = 0;

let surviveTime = 0;

let enemySpawnTimer = 0;
let shootTimer = 0;

let exp = 0;
let needExp = 5;

const WORLD = {
    width: canvas.width,
    height: canvas.height
};

const player = {

    x: WORLD.width / 2,
    y: WORLD.height / 2,

    radius: 16,

    speed: 4,

    hp: 100,
    maxHp: 100,

    level: 1,

    damage: 1,

    fireRate: 500,

    bulletSpeed: 8

};

document.addEventListener("keydown",(e)=>{

    keys[e.key.toLowerCase()] = true;

});

document.addEventListener("keyup",(e)=>{

    keys[e.key.toLowerCase()] = false;

});

startBtn.onclick=()=>{

    menu.style.display="none";

    gameContainer.style.display="block";

    gameRunning=true;

    lastTime=performance.now();

    requestAnimationFrame(gameLoop);

};

function clamp(v,min,max){

    if(v<min) return min;

    if(v>max) return max;

    return v;

}

function distance(x1,y1,x2,y2){

    return Math.hypot(x2-x1,y2-y1);

}

function movePlayer(){

    let dx=0;
    let dy=0;

    if(keys["w"]) dy--;

    if(keys["s"]) dy++;

    if(keys["a"]) dx--;

    if(keys["d"]) dx++;

    if(dx!==0 || dy!==0){

        let len=Math.hypot(dx,dy);

        dx/=len;

        dy/=len;

        player.x+=dx*player.speed;

        player.y+=dy*player.speed;

    }

    player.x=clamp(
        player.x,
        player.radius,
        WORLD.width-player.radius
    );

    player.y=clamp(
        player.y,
        player.radius,
        WORLD.height-player.radius
    );

}

function drawPlayer(){

    ctx.beginPath();

    ctx.arc(

        player.x,

        player.y,

        player.radius,

        0,

        Math.PI*2

    );

    ctx.fillStyle="#36ff74";

    ctx.fill();

    ctx.closePath();

}

function drawBackground(){

    ctx.fillStyle="#10131b";

    ctx.fillRect(

        0,

        0,

        WORLD.width,

        WORLD.height

    );

    ctx.fillStyle="#ffffff22";

    for(let i=0;i<80;i++){

        let x=(i*173)%WORLD.width;

        let y=(i*91)%WORLD.height;

        ctx.fillRect(x,y,2,2);

    }

}

function updateHUD(){

    hpText.textContent="❤️ "+Math.floor(player.hp);

    levelText.textContent="⭐ Lv."+player.level;

    timeText.textContent="⏱ "+Math.floor(surviveTime)+"초";

}

function nearestEnemy(){

    if(enemies.length===0)
        return null;

    let target=null;

    let best=999999999;

    for(let enemy of enemies){

        let d=distance(

            player.x,

            player.y,

            enemy.x,

            enemy.y

        );

        if(d<best){

            best=d;

            target=enemy;

        }

    }

    return target;

}
// ===============================
// School Survivor
// game.js - Part 2
// ===============================

function spawnEnemy(){

    let side=Math.floor(Math.random()*4);

    let x,y;

    switch(side){

        case 0:
            x=Math.random()*WORLD.width;
            y=-30;
            break;

        case 1:
            x=WORLD.width+30;
            y=Math.random()*WORLD.height;
            break;

        case 2:
            x=Math.random()*WORLD.width;
            y=WORLD.height+30;
            break;

        default:
            x=-30;
            y=Math.random()*WORLD.height;

    }

    enemies.push({

        x:x,

        y:y,

        radius:15,

        hp:3,

        speed:1.2+Math.random()*0.5

    });

}

function updateEnemies(){

    for(let i=enemies.length-1;i>=0;i--){

        const enemy=enemies[i];

        let dx=player.x-enemy.x;
        let dy=player.y-enemy.y;

        let len=Math.hypot(dx,dy);

        dx/=len;
        dy/=len;

        enemy.x+=dx*enemy.speed;
        enemy.y+=dy*enemy.speed;

        if(len<player.radius+enemy.radius){

            player.hp-=0.15;

            if(player.hp<=0){

                player.hp=0;

                gameOver();

            }

        }

    }

}

function drawEnemies(){

    for(const enemy of enemies){

        ctx.beginPath();

        ctx.arc(

            enemy.x,

            enemy.y,

            enemy.radius,

            0,

            Math.PI*2

        );

        ctx.fillStyle="#ff4b4b";

        ctx.fill();

    }

}

function shoot(){

    const target=nearestEnemy();

    if(target==null) return;

    let dx=target.x-player.x;
    let dy=target.y-player.y;

    let len=Math.hypot(dx,dy);

    bullets.push({

        x:player.x,

        y:player.y,

        vx:dx/len*player.bulletSpeed,

        vy:dy/len*player.bulletSpeed,

        radius:5,

        damage:player.damage

    });

}

function updateBullets(){

    for(let i=bullets.length-1;i>=0;i--){

        const bullet=bullets[i];

        bullet.x+=bullet.vx;
        bullet.y+=bullet.vy;

        if(

            bullet.x<0||

            bullet.y<0||

            bullet.x>WORLD.width||

            bullet.y>WORLD.height

        ){

            bullets.splice(i,1);

            continue;

        }

        for(let j=enemies.length-1;j>=0;j--){

            const enemy=enemies[j];

            const d=distance(

                bullet.x,

                bullet.y,

                enemy.x,

                enemy.y

            );

            if(d<bullet.radius+enemy.radius){

                enemy.hp-=bullet.damage;

                bullets.splice(i,1);

                if(enemy.hp<=0){

                    gems.push({

                        x:enemy.x,

                        y:enemy.y,

                        radius:6

                    });

                    enemies.splice(j,1);

                }

                break;

            }

        }

    }

}

function drawBullets(){

    ctx.fillStyle="#ffd93d";

    for(const bullet of bullets){

        ctx.beginPath();

        ctx.arc(

            bullet.x,

            bullet.y,

            bullet.radius,

            0,

            Math.PI*2

        );

        ctx.fill();

    }

}
// ===============================
// School Survivor
// game.js - Part 3
// ===============================

function updateGems(){

    for(let i=gems.length-1;i>=0;i--){

        const gem=gems[i];

        let dx=player.x-gem.x;
        let dy=player.y-gem.y;

        let dist=Math.hypot(dx,dy);

        if(dist<140){

            gem.x+=dx*0.08;
            gem.y+=dy*0.08;

        }

        if(dist<player.radius+gem.radius){

            gems.splice(i,1);

            exp++;

            if(exp>=needExp){

                exp=0;

                needExp+=3;

                player.level++;

                openLevelUp();

            }

        }

    }

}

function drawGems(){

    ctx.fillStyle="#4cc9ff";

    for(const gem of gems){

        ctx.beginPath();

        ctx.arc(

            gem.x,

            gem.y,

            gem.radius,

            0,

            Math.PI*2

        );

        ctx.fill();

    }

}

function openLevelUp(){

    gameRunning=false;

    levelUpBox.style.display="block";

}

function closeLevelUp(){

    levelUpBox.style.display="none";

    gameRunning=true;

    lastTime=performance.now();

    requestAnimationFrame(gameLoop);

}

skill1.onclick=()=>{

    player.fireRate*=0.85;

    closeLevelUp();

};

skill2.onclick=()=>{

    player.speed+=0.6;

    closeLevelUp();

};

skill3.onclick=()=>{

    player.maxHp+=20;

    player.hp=player.maxHp;

    closeLevelUp();

};

function gameOver(){

    gameRunning=false;

    gameOverBox.style.display="block";

    finalTime.textContent=
        "생존 시간 : "+
        Math.floor(surviveTime)+"초";

}

function updateGame(dt){

    surviveTime+=dt/1000;

    enemySpawnTimer+=dt;

    shootTimer+=dt;

    if(enemySpawnTimer>1000){

        enemySpawnTimer=0;

        spawnEnemy();

        if(surviveTime>20) spawnEnemy();

        if(surviveTime>40) spawnEnemy();

        if(surviveTime>60) spawnEnemy();

    }

    if(shootTimer>player.fireRate){

        shootTimer=0;

        shoot();

    }

    movePlayer();

    updateEnemies();

    updateBullets();

    updateGems();

}

function drawGame(){

    drawBackground();

    drawGems();

    drawBullets();

    drawEnemies();

    drawPlayer();

    updateHUD();

}
// ===============================
// School Survivor
// game.js - Part 4
// ===============================

let boss = null;

function spawnBoss(){

    boss={

        x:WORLD.width/2,

        y:-80,

        radius:45,

        hp:150,

        maxHp:150,

        speed:1.2

    };

}

function updateBoss(){

    if(boss==null) return;

    let dx=player.x-boss.x;
    let dy=player.y-boss.y;

    let len=Math.hypot(dx,dy);

    dx/=len;
    dy/=len;

    boss.x+=dx*boss.speed;
    boss.y+=dy*boss.speed;

    if(len<boss.radius+player.radius){

        player.hp-=0.35;

        if(player.hp<=0){

            player.hp=0;

            gameOver();

        }

    }

}

function drawBoss(){

    if(boss==null) return;

    ctx.beginPath();

    ctx.arc(

        boss.x,

        boss.y,

        boss.radius,

        0,

        Math.PI*2

    );

    ctx.fillStyle="#8b5cf6";

    ctx.fill();

    ctx.fillStyle="#ffffff";

    ctx.fillRect(

        boss.x-40,

        boss.y-60,

        80,

        8

    );

    ctx.fillStyle="#ff3b3b";

    ctx.fillRect(

        boss.x-40,

        boss.y-60,

        boss.hp/boss.maxHp*80,

        8

    );

}

function hitBoss(){

    if(boss==null) return;

    for(let i=bullets.length-1;i>=0;i--){

        const bullet=bullets[i];

        const d=distance(

            bullet.x,

            bullet.y,

            boss.x,

            boss.y

        );

        if(d<bullet.radius+boss.radius){

            boss.hp-=bullet.damage;

            bullets.splice(i,1);

            if(boss.hp<=0){

                for(let k=0;k<30;k++){

                    gems.push({

                        x:boss.x+(Math.random()-0.5)*120,

                        y:boss.y+(Math.random()-0.5)*120,

                        radius:6

                    });

                }

                boss=null;

            }

        }

    }

}

function drawHpBar(){

    ctx.fillStyle="#444";

    ctx.fillRect(20,500,220,18);

    ctx.fillStyle="#16db65";

    ctx.fillRect(

        20,

        500,

        (player.hp/player.maxHp)*220,

        18

    );

}

function gameLoop(now){

    if(!gameRunning) return;

    delta=now-lastTime;

    lastTime=now;

    updateGame(delta);

    if(surviveTime>120 && boss==null){

        spawnBoss();

    }

    updateBoss();

    hitBoss();

    drawGame();

    drawBoss();

    drawHpBar();

    requestAnimationFrame(gameLoop);

}

drawBackground();

ctx.fillStyle="white";

ctx.font="30px Arial";

ctx.textAlign="center";

ctx.fillText(

    "게임 시작을 누르세요",

    WORLD.width/2,

    WORLD.height/2

);
// ===============================
// School Survivor
// game.js - Part 5 (Final)
// ===============================

function resetGame(){

    bullets.length=0;
    enemies.length=0;
    gems.length=0;

    boss=null;

    exp=0;
    needExp=5;

    surviveTime=0;

    enemySpawnTimer=0;
    shootTimer=0;

    player.x=WORLD.width/2;
    player.y=WORLD.height/2;

    player.hp=player.maxHp;

}

window.addEventListener("blur",()=>{

    keys={};

});

window.addEventListener("resize",()=>{

    canvas.width=960;
    canvas.height=540;

    WORLD.width=canvas.width;
    WORLD.height=canvas.height;

});

setInterval(()=>{

    if(!gameRunning) return;

    for(const enemy of enemies){

        if(surviveTime>30){

            enemy.speed=1.8;

        }

        if(surviveTime>60){

            enemy.speed=2.2;
            enemy.hp=5;

        }

        if(surviveTime>90){

            enemy.speed=2.7;
            enemy.hp=7;

        }

    }

},1000);

function drawExpBar(){

    const w=220;
    const h=12;

    ctx.fillStyle="#444";

    ctx.fillRect(

        WORLD.width-240,

        500,

        w,

        h

    );

    ctx.fillStyle="#4cc9ff";

    ctx.fillRect(

        WORLD.width-240,

        500,

        (exp/needExp)*w,

        h

    );

}

const oldDrawGame=drawGame;

drawGame=function(){

    oldDrawGame();

    drawExpBar();

}

console.clear();

console.log("====================================");
console.log(" School Survivor v1.0");
console.log(" 제작 : ChatGPT + 사용자");
console.log("====================================");
console.log("조작 : WASD");
console.log("자동 공격");
console.log("120초 후 보스 등장");
console.log("====================================");

resetGame();