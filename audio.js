let mic, fft;
let smoothedVol = 0;
let backgroundMusic;
let backgroundMusicPlaying = false;

function setupAudio() {
    // Sets up the various audio systems.
    mic = new p5.AudioIn();
    mic.start();
    mic.amp(2);
    fft = new p5.FFT();
    fft.setInput(mic);
    backgroundMusic = createAudio("assets/Crypt of Carmilla - Whispers from Carmilla's Tomb.mp3");
    backgroundMusic.volume(0.1);
}


function updateAudio() {
    fft.analyze();
    let vol = mic.getLevel();
    // Smoothed Volume will help with detecting voice better.
    smoothedVol = smoothedVol * SMOOTH + vol * (1 - SMOOTH);
}


function toggleMusic() {
    // This will start up the audio systems for the browser to allow for audio to be played.
    userStartAudio().then(() => {
        if (backgroundMusicPlaying){
            backgroundMusic.pause();
            backgroundMusicPlaying = false;
        } else {
            backgroundMusic.loop();
            backgroundMusicPlaying = true;
        }
    });
}
