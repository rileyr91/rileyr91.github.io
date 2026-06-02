const PADDLE_SPEED = 5
const SCALE = 2.3
const VIRTUAL_WIDTH = 960 / SCALE
const VIRTUAL_HEIGHT = 540 / SCALE

let backgroundImg, arrowsImg, arrows, heartsImg, hearts, particle, main, retroFont
let gBricks, bricks, brick, paddles, paddle, balls, ball
let paddleHit, scoreSound, wallHit, confirmSound, select, noSelect, brickHit1, brickHit2, hurt, victory, recover, highScore, pause, music
let gameState = "start" // start, play,pause serve, gameOver, victory, highScores, enterHighScore, paddleSelect
let level = 0
let score = 0
let health = 3
let highlighted = 1
let currentPaddle = 0
let recoverPoints = 5000

let chars = [65, 65, 65]
let highlightedChar = 0

let sortScores = []

function preload() {
    // load graphics
    backgroundImg = loadImage("graphics/background.png")
    main = loadImage("graphics/breakout.png")
    heartsImg = loadImage("graphics/hearts.png")
    arrowsImg = loadImage("graphics/arrows.png")

    // load sounds
    paddleHit = loadSound("sounds/paddle_hit.wav")
    scoreSound = loadSound("sounds/score.wav")
    wallHit = loadSound("sounds/wall_hit.wav")
    confirmSound = loadSound("sounds/confirm.wav")
    select = loadSound("sounds/select.wav")
    noSelect = loadSound("sounds/no-select.wav")
    brickHit1 = loadSound("sounds/brick-hit-1.wav")
    brickHit2 = loadSound("sounds/brick-hit-2.wav")
    hurt = loadSound("sounds/hurt.wav")
    victory = loadSound("sounds/victory.wav")
    recover = loadSound("sounds/recover.wav")
    highScore = loadSound("sounds/high_score.wav")
    pause = loadSound("sounds/pause.wav")
    music = loadSound("sounds/music.wav")

    // load font
    retroFont = loadFont('fonts/font.ttf')
}

function setup() {
    createCanvas(960, 540)
    paddles = generateQuadPaddles(main)
    balls = generateQuadBalls(main)

    bricks = generateQuadBricks(main)
    hearts = generateHearts(heartsImg)
    arrows = generateArrows(arrowsImg)

    paddle = new Paddle(0)
    ball = new Ball(0)

    getHighScores()

    init()

    music.loop()
}

function init() {
    gBricks = createMap(level)

    chars = [65,65,65]
    highlightedChar = 0

    ball = new Ball(parseInt(random(0,7)))
}

function draw() {
    // scale all elements by scale factor
    scale(SCALE)

    image(backgroundImg,0,0,VIRTUAL_WIDTH+1,VIRTUAL_HEIGHT+1)

    if(gameState === "start"){
        start()
    }

    if(gameState === "paddleSelect"){
        paddleSelect()
    }

    if(gameState === "serve" || gameState === "play" || gameState === "pause"){

      renderHealth(health)
      renderScore(score)

      for(let brick of gBricks){
          brick.render()
          brick.psystem.show()
          brick.psystem.update()
      }

      if(gameState !== "pause"){
          paddle.update()
          ball.update()
      }

      paddle.render()
      ball.render()
    }

    if(gameState === "serve"){
        serve()
    }

    if(gameState === "play"){
        play()
    }

    if(gameState === "pause"){
    pauseState();
    }

    if(gameState === "victory"){
        victoryState()
    }

    if(gameState === "gameOver"){
        gameOver()
    }

    if(gameState === "highScores"){
        highScores()
    }

    if(gameState === "enterHighScore"){
        enterHighScore()
    }

    displayFPS()
}

function positionBallOnPaddle() {
    ball.x = paddle.x + paddle.width / 2 - ball.width / 2;
    ball.y = paddle.y - ball.height;
}

function renderScore(value) {
    textFont("monospace");
    textSize(8);
    textAlign(LEFT);
    fill(255);

    text("Score: " + value, VIRTUAL_WIDTH - 90, 11);
}

function renderHealth(value) {
    let healthX = VIRTUAL_WIDTH - 100;

    for (let i = 0; i < value; i++) {
        image(hearts[0], healthX, 4);
        healthX += 11;
    }

    for (let i = 0; i < 3 - value; i++) {
        image(hearts[1], healthX, 4);
        healthX += 11;
    }
}

function displayFPS() {
    textFont("monospace");
    textSize(8);
    textAlign(LEFT);
    fill(0, 255, 0);

    text("FPS: " + parseInt(frameRate()), 10, 11);
}

function checkVictory() {
    for (const gBrick of gBricks) {
        if (gBrick.inPlay) {
            return false;
        }
    }

    return true;
}

function start() {
  textFont("monospace");
  textSize(20);
  fill(255);
  textAlign(CENTER);

  text("BREAKOUT", VIRTUAL_WIDTH / 2, VIRTUAL_HEIGHT / 2);

  textSize(10);

  fill(highlighted === 1 ? color(103, 255, 255) : color(255));
  text("START", VIRTUAL_WIDTH / 2, VIRTUAL_HEIGHT / 2 + 25);

  fill(highlighted === 2 ? color(103, 255, 255) : color(255));
  text("HIGH SCORES", VIRTUAL_WIDTH / 2, VIRTUAL_HEIGHT / 2 + 50);

  fill(255);
  textSize(8);

  text(
      "Press ENTER to begin the game or see your high scores",
      VIRTUAL_WIDTH / 2,
      VIRTUAL_HEIGHT / 2 + 90
  );
  text(
    "Press SPACE during gameplay to pause",
      VIRTUAL_WIDTH / 2,
      VIRTUAL_HEIGHT / 2 + 110
  );
}

function paddleSelect() {
  textFont("monospace");
  fill(255);
  textAlign(CENTER);

  textSize(14);
  text(
    "Select your paddle with left and right arrows",
    VIRTUAL_WIDTH / 2,
    VIRTUAL_HEIGHT / 4
  );

  textSize(8);
  text(
    "Press enter to continue",
    VIRTUAL_WIDTH / 2,
    VIRTUAL_HEIGHT / 3
  );

  if (currentPaddle === 0) tint(40, 40, 40, 128);

  image(
    arrows[0],
    VIRTUAL_WIDTH / 4 - 24,
    VIRTUAL_HEIGHT - VIRTUAL_HEIGHT / 3
  );

  tint(255);

  if (currentPaddle === 3) tint(40, 40, 40, 128);

  image(
    arrows[1],
    3 * VIRTUAL_WIDTH / 4,
    VIRTUAL_HEIGHT - VIRTUAL_HEIGHT / 3
  );

  tint(255);

  image(
    paddles[2 + 4 * currentPaddle],
    VIRTUAL_WIDTH / 2 - 48,
    VIRTUAL_HEIGHT - VIRTUAL_HEIGHT / 3
  );
}

function serve() {
  positionBallOnPaddle();

  textFont("monospace");
  textSize(12);
  fill(255);
  textAlign(CENTER);

  text(
    "Level " + level,
    VIRTUAL_WIDTH / 2,
    VIRTUAL_HEIGHT / 3 + 30
  );

  text(
    "Press enter to serve",
    VIRTUAL_WIDTH / 2,
    VIRTUAL_HEIGHT / 2 + 30
  );
}

function play() {
  if (ball.collides(paddle)) {
    ball.y = paddle.y - ball.height;
    ball.dy = -abs(ball.dy);

    if (
      ball.x < paddle.x + paddle.width / 2 &&
      paddle.dx < 0
    ) {
      ball.dx =
        -0.2 *
        (paddle.x + paddle.width / 2 - ball.x);
    } else if (
      ball.x > paddle.x + paddle.width / 2 &&
      paddle.dx > 0
    ) {
      ball.dx =
        0.2 *
        abs(paddle.x + paddle.width / 2 - ball.x);
    }

    paddleHit.play();
  }

  for (const gBrick of gBricks) {
    if (gBrick.inPlay && ball.collides(gBrick)) {
      score +=
        gBrick.tier * 200 +
        (gBrick.color + 1) * 25;

      gBrick.hit();

      if (score > recoverPoints) {
        health = min(3, health + 1);

        recoverPoints = min(
          100000,
          recoverPoints * 2
        );

        recover.play();
      }

      if (checkVictory()) {
        victory.play();
        gameState = "victory";
        return;
      }

      if (
        ball.x + 2 < gBrick.x &&
        ball.dx > 0
      ) {
        ball.dx = -ball.dx;
        ball.x = gBrick.x - ball.width;
      } else if (
        ball.x + 6 > gBrick.x + gBrick.width &&
        ball.dx < 0
      ) {
        ball.dx = -ball.dx;
        ball.x = gBrick.x + gBrick.width;
      } else if (ball.y < gBrick.y) {
        ball.dy = -ball.dy;
        ball.y = gBrick.y - ball.height;
      } else {
        ball.dy = -ball.dy;
        ball.y = gBrick.y + gBrick.height;
      }

      if (abs(ball.dy) < 5) {
        ball.dy *= 1.02;
      }

      break;
    }
  }

  if (ball.y > VIRTUAL_HEIGHT) {
    hurt.play();
    health--;

    if (health === 0) {
      gameState = "gameOver";
      return;
    }

    ball.reset();
    gameState = "serve";
  }
}
function pauseState() {
    textFont("monospace");
    textAlign(CENTER);

    fill(255);
    textSize(24);
    text(
        "PAUSED",
        VIRTUAL_WIDTH / 2,
        VIRTUAL_HEIGHT / 2
    );

    textSize(10);
    text(
        "Press SPACE to continue",
        VIRTUAL_WIDTH / 2,
        VIRTUAL_HEIGHT / 2 + 25
    );
}
function victoryState() {
  positionBallOnPaddle();

  ball.dx = 0;
  ball.dy = 0;

  health = 3;

  paddle.render();
  ball.render();

  renderHealth(health);
  renderScore(score);

  textFont("monospace");
  textSize(24);
  fill(255);
  textAlign(CENTER);

  text(
    "Level " + level + " complete",
    VIRTUAL_WIDTH / 2,
    VIRTUAL_HEIGHT / 4
  );

  textSize(12);

  text(
    "Press enter to serve",
    VIRTUAL_WIDTH / 2,
    3 * VIRTUAL_HEIGHT / 4
  );
}

function gameOver() {
  textFont("monospace");
  textSize(24);
  fill(255);
  textAlign(CENTER);

  text("GAME OVER", VIRTUAL_WIDTH / 2, VIRTUAL_HEIGHT / 3);

  textSize(14);
  text(
    "Final Score: " + score,
    VIRTUAL_WIDTH / 2,
    VIRTUAL_HEIGHT / 2
  );

  text(
    "Press Enter",
    VIRTUAL_WIDTH / 2,
    3 * VIRTUAL_HEIGHT / 4
  );
}

function highScores() {
  textFont("monospace");
  textSize(24);
  fill(255);
  textAlign(CENTER);

  text("HIGH SCORES", VIRTUAL_WIDTH / 2, 30);

  textSize(12);

  for (let i = 0; i < min(sortScores.length, 10); i++) {
    const rowY = 60 + i * 13;

    textAlign(LEFT);
    text(
      (i + 1) + ".",
      VIRTUAL_WIDTH / 4 + 22,
      rowY
    );

    textAlign(RIGHT);
    text(
      sortScores[i].name,
      VIRTUAL_WIDTH / 2,
      rowY
    );

    text(
      sortScores[i].score,
      3 * VIRTUAL_WIDTH / 4 - 20,
      rowY
    );
  }

  textAlign(CENTER);
  textSize(8);

  text(
    "Press escape to return to the main menu",
    VIRTUAL_WIDTH / 2,
    VIRTUAL_HEIGHT - 10
  );
}

function enterHighScore() {
  textFont("monospace");
  textSize(14);
  fill(255);
  textAlign(CENTER);

  text(
    "Your score: " + score,
    VIRTUAL_WIDTH / 2,
    30
  );

  textSize(24);

  fill(highlightedChar === 0 ? color(103, 255, 255) : color(255));
  text(
    String.fromCharCode(chars[0]),
    VIRTUAL_WIDTH / 2 - 20,
    VIRTUAL_HEIGHT / 2
  );

  fill(highlightedChar === 1 ? color(103, 255, 255) : color(255));
  text(
    String.fromCharCode(chars[1]),
    VIRTUAL_WIDTH / 2,
    VIRTUAL_HEIGHT / 2
  );

  fill(highlightedChar === 2 ? color(103, 255, 255) : color(255));
  text(
    String.fromCharCode(chars[2]),
    VIRTUAL_WIDTH / 2 + 20,
    VIRTUAL_HEIGHT / 2
  );

  fill(255);
  textSize(8);

  text(
    "Use arrow keys to set name. Press enter to confirm",
    VIRTUAL_WIDTH / 2,
    VIRTUAL_HEIGHT - 10
  );
}

function getHighScores() {
    sortScores = [];

    try {
        const raw = window.localStorage.getItem("breakout");

        if (!raw) {
            window.localStorage.setItem(
                "breakout",
                JSON.stringify([])
            );
            return;
        }

        const parsed = JSON.parse(raw);

        if (Array.isArray(parsed)) {
            sortScores = parsed
                .filter(
                    item =>
                        item &&
                        item.name &&
                        Number.isFinite(Number(item.score))
                )
                .map(item => ({
                    name: String(item.name)
                        .slice(0, 3)
                        .toUpperCase(),
                    score: Number(item.score)
                }))
                .sort((a, b) => b.score - a.score)
                .slice(0, 10);
        }
    }
    catch (error) {
        sortScores = [];

        window.localStorage.setItem(
            "breakout",
            JSON.stringify([])
        );
    }
}

function saveNewHighScore() {
    const name = String.fromCharCode(
        chars[0],
        chars[1],
        chars[2]
    );

    sortScores.push({
        name,
        score: Number(score)
    });

    sortScores = sortScores
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);

    window.localStorage.setItem(
        "breakout",
        JSON.stringify(sortScores)
    );
}

function checkIfHighScore() {
    if (sortScores.length < 10) {
        return true;
    }

    for (const oldScore of sortScores) {
        if (score > Number(oldScore.score)) {
            return true;
        }
    }

    return false;
}
