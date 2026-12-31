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
        create: create,
        update: update
    }
};

const game = new Phaser.Game(config);

let player;
let keys;
let camera;

const TILE_WIDTH = 64;
const TILE_HEIGHT = 32;

function create() {
    const scene = this;

    // 월드 크기
    this.physics = null;

    const worldWidth = 2400;
    const worldHeight = 1400;

    this.cameras.main.setBounds(
        0, 0, worldWidth, worldHeight
    );

    // 바닥 타일 생성
    const ground = this.add.graphics();

    for (let x = 0; x < 40; x++) {
        for (let y = 0; y < 40; y++) {

            const screenX =
                1200 + (x - y) * TILE_WIDTH / 2;

            const screenY =
                100 + (x + y) * TILE_HEIGHT / 2;

            ground.fillStyle(
                (x + y) % 2 === 0
                    ? 0x30304b
                    : 0x383854
            );

            ground.beginPath();

            ground.moveTo(
                screenX,
                screenY - TILE_HEIGHT / 2
            );

            ground.lineTo(
                screenX + TILE_WIDTH / 2,
                screenY
            );

            ground.lineTo(
                screenX,
                screenY + TILE_HEIGHT / 2
            );

            ground.lineTo(
                screenX - TILE_WIDTH / 2,
                screenY
            );

            ground.closePath();
            ground.fillPath();

            ground.lineStyle(1, 0x454566, 0.5);
            ground.strokePath();
        }
    }

    // 플레이어 임시 스프라이트 생성
    const sprite = this.add.graphics();

    // 그림자
    sprite.fillStyle(0x080810, 0.5);
    sprite.fillEllipse(0, 14, 24, 10);

    // 다리
    sprite.fillStyle(0x34345e);
    sprite.fillRect(-7, 3, 5, 12);
    sprite.fillRect(2, 3, 5, 12);

    // 몸통
    sprite.fillStyle(0x6655cc);
    sprite.fillRect(-9, -12, 18, 17);

    // 얼굴
    sprite.fillStyle(0xffd9b5);
    sprite.fillRect(-6, -23, 12, 12);

    // 머리카락
    sprite.fillStyle(0x25213f);
    sprite.fillRect(-7, -25, 14, 5);

    // 눈
    sprite.fillStyle(0x65ffff);
    sprite.fillRect(-4, -19, 2, 2);
    sprite.fillRect(3, -19, 2, 2);

    sprite.generateTexture("player", 32, 32);
    sprite.destroy();

    player = this.add.image(
        1200,
        700,
        "player"
    );

    player.setOrigin(0.5, 0.5);

    // 키보드 입력
    keys = this.input.keyboard.addKeys({
        up: Phaser.Input.Keyboard.KeyCodes.W,
        down: Phaser.Input.Keyboard.KeyCodes.S,
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,

        up2: Phaser.Input.Keyboard.KeyCodes.UP,
        down2: Phaser.Input.Keyboard.KeyCodes.DOWN,
        left2: Phaser.Input.Keyboard.KeyCodes.LEFT,
        right2: Phaser.Input.Keyboard.KeyCodes.RIGHT
    });

    // 카메라가 플레이어 추적
    camera = this.cameras.main;

    camera.startFollow(
        player,
        true,
        0.1,
        0.1
    );

    // 안내 문구
    this.add.text(16, 16, "PRISM ARPG | PROTOTYPE 0.1", {
        fontSize: "16px",
        color: "#ffffff",
        fontFamily: "monospace"
    }).setScrollFactor(0);

    this.add.text(16, 40, "WASD / ARROW KEYS : MOVE", {
        fontSize: "11px",
        color: "#aaaacc",
        fontFamily: "monospace"
    }).setScrollFactor(0);
}

function update(time, delta) {

    const speed = 0.25 * delta;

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

    // 대각선 이동 속도 보정
    const length = Math.hypot(dx, dy);

    if (length > 0) {
        dx /= length;
        dy /= length;

        player.x += dx * speed;
        player.y += dy * speed;
    }

    // 월드 경계
    player.x = Phaser.Math.Clamp(player.x, 50, 2350);
    player.y = Phaser.Math.Clamp(player.y, 50, 1350);
}