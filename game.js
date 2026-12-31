
const config = {
    type: Phaser.AUTO,
    parent: "game-container",
    width: 960,
    height: 540,
    pixelArt: true,
    antialias: false,
    backgroundColor: "#171725",

    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },

    scene: {
        create,
        update
    }
};

const game = new Phaser.Game(config);

let player;
let keys;
let monsters = [];
let bullets = [];

let hp = 100;
let exp = 0;
let defeated = 0;

let facing = { x: 0, y: -1 };
let lastAttack = 0;

let hpText;
let expText;
let killText;

const WORLD_W = 2400;
const WORLD_H = 1400;
const TILE_W = 64;
const TILE_H = 32;

const PLAYER_SPEED = 0.25;
const ATTACK_COOLDOWN = 300;
const BULLET_SPEED = 0.65;
const BULLET_DAMAGE = 25;

function create() {
    // 월드 바닥
    const ground = this.add.graphics();

    for (let x = 0; x < 40; x++) {
        for (let y = 0; y < 40; y++) {
            const sx = 1200 + (x - y) * TILE_W / 2;
            const sy = 100 + (x + y) * TILE_H / 2;

            ground.fillStyle(
                (x + y) % 2 === 0 ? 0x30304b : 0x383854
            );

            ground.beginPath();
            ground.moveTo(sx, sy - TILE_H / 2);
            ground.lineTo(sx + TILE_W / 2, sy);
            ground.lineTo(sx, sy + TILE_H / 2);
            ground.lineTo(sx - TILE_W / 2, sy);
            ground.closePath();
            ground.fillPath();
        }
    }

    // 플레이어 텍스처
    const p = this.make.graphics({ x: 0, y: 0, add: false });

    p.fillStyle(0x080810, 0.5);
    p.fillEllipse(16, 29, 24, 6);

    p.fillStyle(0x34345e);
    p.fillRect(9, 21, 5, 9);
    p.fillRect(18, 21, 5, 9);

    p.fillStyle(0x6655cc);
    p.fillRect(7, 12, 18, 12);

    p.fillStyle(0xffd9b5);
    p.fillRect(10, 3, 12, 12);

    p.fillStyle(0x25213f);
    p.fillRect(9, 1, 14, 5);

    p.fillStyle(0x65ffff);
    p.fillRect(12, 8, 2, 2);
    p.fillRect(19, 8, 2, 2);

    p.generateTexture("player", 32, 32);
    p.destroy();

    // 크리스탈 슬라임 텍스처
    const m = this.make.graphics({ x: 0, y: 0, add: false });

    m.fillStyle(0x100b35, 0.5);
    m.fillEllipse(16, 29, 28, 8);

    m.fillStyle(0x8b45e8);
    m.fillPoints([
        { x: 16, y: 2 },
        { x: 28, y: 13 },
        { x: 25, y: 26 },
        { x: 7, y: 26 },
        { x: 4, y: 13 }
    ], true);

    m.fillStyle(0xd7aaff);
    m.fillRect(10, 10, 5, 4);

    m.fillStyle(0xffffff);
    m.fillRect(11, 11, 2, 2);

    m.fillStyle(0x271052);
    m.fillRect(18, 15, 3, 3);

    m.generateTexture("slime", 32, 32);
    m.destroy();

    // 프리즘 탄환 텍스처
    const b = this.make.graphics({ x: 0, y: 0, add: false });

    b.fillStyle(0x65ffff);
    b.fillRect(4, 4, 8, 8);

    b.fillStyle(0xffffff);
    b.fillRect(6, 6, 4, 4);

    b.generateTexture("bullet", 16, 16);
    b.destroy();

    // 플레이어 생성
    player = this.add.image(1200, 700, "player");
    player.setDepth(player.y);

    // 몬스터 생성
    for (let i = 0; i < 6; i++) {
        const monster = this.add.image(
            1000 + Math.random() * 400,
            550 + Math.random() * 300,
            "slime"
        );

        monster.hp = 50;
        monster.speed = 0.035;
        monster.alive = true;
        monster.setDepth(monster.y);

        monsters.push(monster);
    }

    // 키보드
    keys = this.input.keyboard.addKeys({
        up: "W",
        down: "S",
        left: "A",
        right: "D",
        up2: "UP",
        down2: "DOWN",
        left2: "LEFT",
        right2: "RIGHT",
        attack: "SPACE"
    });

    // 카메라
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.startFollow(player, true, 0.1, 0.1);

    // UI
    hpText = this.add.text(16, 16, "", {
        fontSize: "16px",
        color: "#ff9999",
        fontFamily: "monospace"
    }).setScrollFactor(0).setDepth(1000);

    expText = this.add.text(16, 40, "", {
        fontSize: "14px",
        color: "#aaffff",
        fontFamily: "monospace"
    }).setScrollFactor(0).setDepth(1000);

    killText = this.add.text(16, 62, "", {
        fontSize: "14px",
        color: "#ddbbff",
        fontFamily: "monospace"
    }).setScrollFactor(0).setDepth(1000);

    this.add.text(16, 90, "WASD: MOVE | SPACE: ATTACK", {
        fontSize: "11px",
        color: "#aaaacc",
        fontFamily: "monospace"
    }).setScrollFactor(0).setDepth(1000);

    this.add.text(16, 120, "PRISM ARPG | PROTOTYPE 0.2", {
        fontSize: "11px",
        color: "#65ffff",
        fontFamily: "monospace"
    }).setScrollFactor(0).setDepth(1000);

    updateUI();
}

function update(time, delta) {
    const speed = PLAYER_SPEED * delta;

    // 이동 입력
    let dx = 0;
    let dy = 0;

    if (keys.up.isDown || keys.up2.isDown) {
        dx -= 1;
        dy -= 1;
    }

    if (keys.down.isDown || keys.down2.isDown) {
        dx += 1;
        dy += 1;
    }

    if (keys.left.isDown || keys.left2.isDown) {
        dx -= 1;
        dy += 1;
    }

    if (keys.right.isDown || keys.right2.isDown) {
        dx += 1;
        dy -= 1;
    }

    const length = Math.hypot(dx, dy);

    if (length > 0) {
        dx /= length;
        dy /= length;

        player.x += dx * speed;
        player.y += dy * speed;

        facing = { x: dx, y: dy };
    }

    player.x = Phaser.Math.Clamp(player.x, 50, WORLD_W - 50);
    player.y = Phaser.Math.Clamp(player.y, 50, WORLD_H - 50);

    player.setDepth(player.y);

    // 공격
    if (
        Phaser.Input.Keyboard.JustDown(keys.attack) &&
        time - lastAttack >= ATTACK_COOLDOWN
    ) {
        fireBullet(time);
    }

    // 탄환 이동
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];

        bullet.x += bullet.vx * delta;
        bullet.y += bullet.vy * delta;

        let remove = false;

        if (
            bullet.x < 0 || bullet.x > WORLD_W ||
            bullet.y < 0 || bullet.y > WORLD_H
        ) {
            remove = true;
        }

        // 몬스터 충돌
        for (const monster of monsters) {
            if (!monster.alive) continue;

            const distance = Phaser.Math.Distance.Between(
                bullet.x, bullet.y,
                monster.x, monster.y
            );

            if (distance < 24) {
                monster.hp -= BULLET_DAMAGE;
                remove = true;

                // 피격 시 색상 변경
                monster.setTint(0xffffff);

                thisTimeOut(monster);

                if (monster.hp <= 0) {
                    monster.alive = false;
                    monster.destroy();

                    exp += 10;
                    defeated++;

                    updateUI();
                }

                break;
            }
        }

        if (remove) {
            bullet.destroy();
            bullets.splice(i, 1);
        }
    }

    // 몬스터 추적
    for (const monster of monsters) {
        if (!monster.alive) continue;

        const mx = player.x - monster.x;
        const my = player.y - monster.y;
        const distance = Math.hypot(mx, my);

        if (distance > 30) {
            monster.x += (mx / distance) * monster.speed * delta;
            monster.y += (my / distance) * monster.speed * delta;
        }

        monster.setDepth(monster.y);
    }
}

function fireBullet(time) {
    lastAttack = time;

    const bullet = thisSceneAddBullet();

    bullet.x = player.x + facing.x * 20;
    bullet.y = player.y + facing.y * 20;

    bullet.vx = facing.x * BULLET_SPEED;
    bullet.vy = facing.y * BULLET_SPEED;

    bullets.push(bullet);
}

function thisSceneAddBullet() {
    return game.scene.scenes[0].add.image(0, 0, "bullet");
}

function thisTimeOut(monster) {
    game.scene.scenes[0].time.delayedCall(80, () => {
        if (monster.active) {
            monster.clearTint();
        }
    });
}

function updateUI() {
    if (!hpText) return;

    hpText.setText("HP: " + hp + " / 100");
    expText.setText("EXP: " + exp);
    killText.setText("DEFEATED: " + defeated);
}
