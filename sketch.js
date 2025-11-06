let quizTable;
let questions = [];
let particles = [];

let gameState = 'start'; // 'start', 'quiz', 'result'
let currentQuestionIndex = 0;
let score = 0;

let optionBoxes = [];
let selectedOption = -1;
let selectionTime = 0;
const selectionEffectDuration = 30; // frames

// Animation variables
let praiseParticles = [];
let encouragementShapes = [];

function preload() {
  quizTable = loadTable('quiz.csv', 'csv', 'header');
}

function setup() {
  createCanvas(windowWidth * 0.8, windowHeight * 0.9);
  noCursor();
  

  // Parse questions from the CSV table
  for (let i = 0; i < quizTable.getRowCount(); i++) {
    let row = quizTable.getRow(i);
    let question = {
      text: row.getString('question'),
      options: [
        row.getString('optionA'),
        row.getString('optionB'),
        row.getString('optionC'),
        row.getString('optionD')
      ],
      correct: row.getString('correctAnswer')
    };
    questions.push(question);
  }

  updateLayout();
}

function draw() {
  background('#f7d6e0');

  if (gameState === 'start') {
    drawStartScreen();
  } else if (gameState === 'quiz') {
    drawQuizScreen();
  } else if (gameState ==='result') {
    drawResultScreen();
  }

  drawCursor();
}

function windowResized() {
  resizeCanvas(windowWidth * 0.8, windowHeight * 0.9);
  updateLayout();
}

function updateLayout() {
  optionBoxes = [];
  // Define clickable areas for options based on canvas size
  for (let i = 0; i < 4; i++) {
    optionBoxes.push({ x: width * 0.125, y: height * 0.375 + i * (height * 0.125), w: width * 0.75, h: height * 0.1 });
  }
}

function drawStartScreen() {
  textAlign(CENTER, CENTER);
  textSize(width / 12.5);
  fill(0);
  text("Welcome to the Quiz!", width / 2, height / 2 - height * 0.1);
  textSize(width / 20);
  text("Click to Start", width / 2, height / 2 + height * 0.05);
}

function drawQuizScreen() {
  if (currentQuestionIndex >= questions.length) {
    gameState = 'result';
    prepareResultAnimations();
    return;
  }

  let currentQuestion = questions[currentQuestionIndex];

  // Display question
  textAlign(LEFT, TOP);
  textSize(width / 20);
  fill(0);
  text(currentQuestion.text, width * 0.125, height * 0.125, width * 0.75, height * 0.25);

  // Display options
  for (let i = 0; i < currentQuestion.options.length; i++) {
    let box = optionBoxes[i];
    let isHovered = mouseX > box.x && mouseX < box.x + box.w && mouseY > box.y && mouseY < box.y + box.h;

    if (isHovered) {
      fill(200, 200, 255); // Highlight on hover
    } else {
      fill(255);
    }
    stroke(0);
    rect(box.x, box.y, box.w, box.h, 10);

    fill(0);
    noStroke();
    textAlign(LEFT, CENTER);
    textSize(width / 25);
    text(currentQuestion.options[i], box.x + width * 0.05, box.y + box.h / 2);
  }

  // Selection effect
  if (selectedOption !== -1) {
    let elapsed = frameCount - selectionTime;
    if (elapsed < selectionEffectDuration) {
      let box = optionBoxes[selectedOption];
      let alpha = map(elapsed, 0, selectionEffectDuration, 255, 0);
      let correct = questions[currentQuestionIndex].correct.charCodeAt(0) - 'A'.charCodeAt(0);
      
      if (selectedOption === correct) {
        fill(0, 255, 0, alpha); // Green for correct
      } else {
        fill(255, 0, 0, alpha); // Red for incorrect
      }
      noStroke();
      rect(box.x, box.y, box.w, box.h, 10);
    } else {
      selectedOption = -1;
      currentQuestionIndex++;
    }
  }
}

function drawResultScreen() {
  let percentage = score / questions.length;
  textAlign(CENTER, CENTER);
  textSize(width / 12.5);
  fill(0);
  text("Quiz Complete!", width / 2, height * 0.125);
  textSize(width / 16.6);
  text(`Your score: ${score} / ${questions.length}`, width / 2, height * 0.25);

  if (percentage >= 0.8) {
    drawPraiseAnimation();
  } else {
    drawEncouragementAnimation();
  }
  textSize(width / 25);
  text("Click to restart", width / 2, height - height * 0.075);
}

function mousePressed() {
  if (gameState === 'start') {
    gameState = 'quiz';
  } else if (gameState === 'quiz' && selectedOption === -1) {
    for (let i = 0; i < optionBoxes.length; i++) {
      let box = optionBoxes[i];
      if (mouseX > box.x && mouseX < box.x + box.w && mouseY > box.y && mouseY < box.y + box.h) {
        checkAnswer(i);
        break;
      }
    }
  } else if (gameState === 'result') {
    // Reset quiz
    gameState = 'start';
    currentQuestionIndex = 0;
    score = 0;
    praiseParticles = [];
    encouragementShapes = [];
  }
}

function checkAnswer(selectedIndex) {
  let currentQuestion = questions[currentQuestionIndex];
  let correctIndex = currentQuestion.correct.charCodeAt(0) - 'A'.charCodeAt(0);

  if (selectedIndex === correctIndex) {
    score++;
  }

  selectedOption = selectedIndex;
  selectionTime = frameCount;
}

function drawCursor() {
  particles.push(new Particle(mouseX, mouseY));

  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].show();
    if (particles[i].isFinished()) {
      particles.splice(i, 1);
    }
  }
  fill(255, 0, 100);
  noStroke();
  ellipse(mouseX, mouseY, 10, 10);
}

class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = random(-1, 1);
    this.vy = random(-1, 1);
    this.alpha = 255;
    this.color = color(random(255), random(255), random(255));
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= 5;
  }

  show() {
    noStroke();
    fill(this.color.levels[0], this.color.levels[1], this.color.levels[2], this.alpha);
    ellipse(this.x, this.y, 8);
  }

  isFinished() {
    return this.alpha < 0;
  }
}

function prepareResultAnimations() {
  let percentage = score / questions.length;
  if (percentage >= 0.8) {
    for (let i = 0; i < 100; i++) {
      praiseParticles.push(new Particle(random(width), random(height)));
    }
  } else {
    for (let i = 0; i < 5; i++) {
      encouragementShapes.push({
        x: random(width),
        y: random(height),
        size: random(20, 50),
        speed: random(1, 3)
      });
    }
  }
}

function drawPraiseAnimation() {
  for (let i = praiseParticles.length - 1; i >= 0; i--) {
    praiseParticles[i].update();
    praiseParticles[i].show();
    if (praiseParticles[i].isFinished()) {
      praiseParticles[i] = new Particle(random(width), random(height));
    }
  }
  textSize(28);
  fill(0, 150, 0);
  text("Excellent Work!", width / 2, height / 2);
}

function drawEncouragementAnimation() {
  for (let shape of encouragementShapes) {
    shape.y += shape.speed;
    if (shape.y > height) {
      shape.y = -shape.size;
      shape.x = random(width);
    }
    fill(100, 100, 255, 150);
    noStroke();
    ellipse(shape.x, shape.y, shape.size);
  }
  textSize(28);
  fill(150, 0, 0);
  text("Good effort! Keep trying!", width / 2, height / 2);
}
