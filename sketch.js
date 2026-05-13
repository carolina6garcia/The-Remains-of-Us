let batIMG;
let bats = [];

let backgroundIMG;
let recordPlayerIMG;
let imgW, imgH;

let coffinIMG;
let coffinOpenIMG;
let coverBuffer;
let coffinImgH, coffinImgW;

let paintingIMG, eyesIMG;

let letterIMG;
let letterWidth, letterHeight;

let typewriterIMG;
let typewriterWidth, typewriterHeight;
let letterTriggered = false;
let typewriterDown = true;

let currentX, currentY;
let targetX, targetY;

let fullText = 'Sometimes after an hour of apathy, my strange and beautiful companion would take my hand and hold it with a fond pressure, renewed again and again; blushing softly, gazing into my face with languid and burning eyes, and breathing so fast that her dress rose and fell with the tumultuous respiration. It was like the ardor of a lover; it embarrassed me; it was hateful and yet overpowering; and with gloating eyes she drew me to her, and her hot lips traveled along my cheek in kisses; and she would whisper, almost in sobs, “You are mine, you shall be mine, and you and I are one forever.”';
let displayIndex = 0;
let paperX = 223;
let paperY = 376;
let paperWidth = 452;
let paperHeight = 218;
let paperCurrentX, paperCurrentY;
let paperTargetX, paperTargetY;

let spiritBoxIMG;
let spiritBoxNeedleIMG;
let spiritBoxWidth, spiritBoxHeight;

function preload()
{
    batIMG = loadImage('assets/bat2.png');
    recordPlayerIMG = loadImage('assets/record_player.png');
    coffinIMG = loadImage('assets/coffin.png');
    coffinOpenIMG = loadImage('assets/coffin_open.png');
    backgroundIMG = loadImage('assets/background2.png');
    paintingIMG = loadImage('assets/painting.png');
    eyesIMG = loadImage('assets/eyes.png');
    letterIMG = loadImage('assets/letter.png');
    typewriterIMG = loadImage('assets/typewriter.png');
    spiritBoxIMG = loadImage('assets/spiritbox.png');
    spiritBoxNeedleIMG = loadImage('assets/needle.png');
    
}

function setup() {
    createCanvas(1500, 800);

    // Sets up the mic for usage with the spiritbox.
    setupAudio();

    // Sets up 5 bats to be in the left corner of the room.
    for (let i = 0; i < 5; i++){
        bats.push(new Bat());
    }

    // Sets up the separate display buffer so you can erase with destroying any of the other images.
    coffinImgW = coffinIMG.width * COFFIN_SCALE;
    coffinImgH = coffinIMG.height * COFFIN_SCALE;
    coverBuffer = createGraphics(coffinImgW, coffinImgH);
    coverBuffer.image(coffinIMG, 0, 0, coffinImgW, coffinImgH);

    // These 4 parts all handle scaling of various images to allow for proper mouse interaction.
    letterWidth  = letterIMG.width  * LETTER_SCALE;
    letterHeight = letterIMG.height * LETTER_SCALE;

    typewriterWidth = typewriterIMG.width * TYPEWRITER_SCALE;
    typewriterHeight = typewriterIMG.height * TYPEWRITER_SCALE;

    spiritBoxHeight = spiritBoxIMG.height * SPIRIT_BOX_SCALE;
    spiritBoxWidth = spiritBoxIMG.width * SPIRIT_BOX_SCALE;

    imgW = recordPlayerIMG.width * RECORD_PLAYER_SCALE;
    imgH = recordPlayerIMG.height * RECORD_PLAYER_SCALE;

    // These parts are for the transition for the typewriter and the paper bounds for the text going up and down.
    targetX = LETTER_X + (letterWidth - typewriterWidth) / 2;
    targetY = LETTER_Y + (letterHeight - typewriterHeight) / 2;

    currentX = targetX;
    currentY = targetY + OFFSCREEN_Y_OFFSET;

    paperCurrentX = paperX;
    paperCurrentY = paperY + OFFSCREEN_Y_OFFSET;

    paperTargetX = paperX;
    paperTargetY = paperY;
}

function draw() {
    image(backgroundIMG, 0, 0, width, height);

    // Changes the cursor to be a planchette
    cursor('assets/cursor.png');

    // This is what properly updates and draws the bats for mouse interactions.
    for (let bat of bats){
        bat.update();
        bat.draw();
    }

    // This flips the image horizontally.
    push();
        translate(RECORD_PLAYER_X + imgW, RECORD_PLAYER_Y);
        scale(-1, 1);
        image(recordPlayerIMG, 0, 0, imgW, imgH);
    pop();

    // This small section is for allowing you to erase the top coffin image so you can see what's underneath!
    image(coffinOpenIMG, IMGX, IMGY, coffinImgW, coffinImgH);
    image(coverBuffer, IMGX, IMGY, coffinImgW, coffinImgH);

    if (mouseIsPressed) {
        let localX = mouseX - IMGX;
        let localY = mouseY - IMGY;

        coverBuffer.erase();
        coverBuffer.noStroke();
        coverBuffer.circle(localX, localY, 60);
        coverBuffer.noErase();
    }

    // This section is so you can see the eyes in the painting follow your mouse!
    let eyeWorldX = PAINTING_X + EYE_PIVOT_X;
    let eyeWorldY = PAINTING_Y + EYE_PIVOT_Y;

    let dx = mouseX - eyeWorldX;
    let dy = mouseY - eyeWorldY;
    let d = sqrt(dx * dx + dy * dy);

    if (d > 0){
        let offsetX = (dx / d) * MAX_OFFSET;
        let offsetY = (dy / d) * MAX_OFFSET;
        fill(245);
        noStroke();
        rect(PAINTING_X + offsetX + EYE_PIVOT_X - 20,
            PAINTING_Y + offsetY + EYE_PIVOT_Y - 10,
            200, 40
        );

        image(eyesIMG, PAINTING_X + offsetX - 3, PAINTING_Y + offsetY + 3);
    } else {
        image(eyesIMG, PAINTING_X - 3, PAINTING_Y + 3);
    }

    image(paintingIMG, PAINTING_X, PAINTING_Y);


    // This section allows the spiritbox needle to move with your voice!
    image(spiritBoxIMG, SPIRIT_BOX_X, SPIRIT_BOX_Y, spiritBoxWidth, spiritBoxHeight);

    let pivotX = NEEDLE_PIVOT_X * SPIRIT_BOX_SCALE;
    let pivotY = NEEDLE_PIVOT_Y * SPIRIT_BOX_SCALE;

    updateAudio();

    let angle = map(smoothedVol, 0, 0.1, MIN_ANGLE, MAX_ANGLE);
    angle = constrain(angle, MIN_ANGLE, MAX_ANGLE);

    push();
        translate(SPIRIT_BOX_X + pivotX, SPIRIT_BOX_Y + pivotY);
        rotate(angle);
        image(spiritBoxNeedleIMG, -pivotX, -pivotY, spiritBoxWidth, spiritBoxHeight);
    pop();

    // This final section allows you to type a message using a typewriter, but only while the typewriter is showing from pressing the letter!
    image(letterIMG, LETTER_X, LETTER_Y, letterWidth, letterHeight);

    if (letterTriggered){
        currentX = lerp(currentX, targetX, 0.05);
        currentY = lerp(currentY, targetY, 0.05);
        
        paperCurrentX = lerp(paperCurrentX, paperTargetX, 0.05);
        paperCurrentY = lerp(paperCurrentY, paperTargetY, 0.05);

        if (abs(currentY - targetY) < 0.5){
            currentY = targetY;
            currentX = targetX;
            letterTriggered = false;
            typewriterDown = !typewriterDown;
        }

        if (abs(paperCurrentY - paperTargetY) < 0.5){
            paperCurrentY = paperTargetY;
            paperCurrentX = paperTargetX;
            console.log(paperCurrentX, paperCurrentY);
        }
    }

    image(typewriterIMG, currentX, currentY, typewriterWidth, typewriterHeight);

    textFont('Courier New');
    fill(20, 20, 20, 170);
    textSize(14);
    text(fullText.substring(0, displayIndex), paperCurrentX, paperCurrentY, paperWidth, paperHeight);    
}

// These are Collision checks for the mouse to know what you clicked on.
function mousePressed(){
    if (
        mouseX > RECORD_PLAYER_X &&
        mouseX < RECORD_PLAYER_X + imgW &&
        mouseY > RECORD_PLAYER_Y &&
        mouseY < RECORD_PLAYER_Y + imgH
    ){
        toggleMusic();
    }

    if (
        mouseX > LETTER_X &&
        mouseX < LETTER_X + letterWidth &&
        mouseY > LETTER_Y &&
        mouseY < LETTER_Y + letterHeight
    ){
        if (!letterTriggered && !typewriterDown){
            targetY = targetY + OFFSCREEN_Y_OFFSET;
            paperTargetY = paperTargetY + OFFSCREEN_Y_OFFSET;
        } else {
            targetY = LETTER_Y + (letterHeight - typewriterHeight) / 2;
            paperTargetY = paperY;
        }
        letterTriggered = true;
    }
}

// This allows you to type on the typewriter several characters at a time!
function keyPressed()
{
    console.log(typewriterDown);
    if (displayIndex < fullText.length && !typewriterDown) {
        displayIndex += 4;
    }
}
