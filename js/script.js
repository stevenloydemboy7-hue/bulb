document.addEventListener("DOMContentLoaded", () => {
    let btn = document.querySelector(".btn");
    let image = document.getElementById("bulb_img");
    let audio = document.querySelector("#audio");
    let lightHum = document.querySelector("#light-hum");
    let flicker = document.querySelector("#flicker");
    let scareSnd = document.querySelector("#scare_snd");
    let body = document.body;
    let timer; // for the bulb_start -> bulb_on delay
    let scare = document.querySelector(".scare");
    let scareVid = document.querySelector("#scare_vid");
    let scareTimer; // waits before the scare
    let videoOk = true; // becomes false if scare.mp4 is missing or broken

    const SCARE_DELAY = 1500; // ms after the light turns on (change if you want)

    lightHum.volume = 0.6;
    flicker.volume = 0.8;

    // play() can be blocked by the browser, so never let it throw
    function safePlay(el) {
        el.currentTime = 0;
        let p = el.play();
        if (p && p.catch) p.catch(() => {});
    }

    scareVid.addEventListener("error", () => { videoOk = false; });

    btn.addEventListener("click", () => {
        body.classList.toggle("on"); // css uses .on
        lightChange();
        scareChange();

        // click sound, start over every time
        safePlay(audio);
    });

    function lightChange() {
        clearTimeout(timer); // in case it was clicked again too fast

        if (image.src.includes("bulb_off")) {
            // turn on: warm up (buzzing flicker) first, then full light
            image.src = "images/bulb_start.png";
            safePlay(flicker);

            timer = setTimeout(() => {
                image.src = "images/bulb_on.png";
                safePlay(lightHum); // steady hum once fully lit
            }, 1200);
        } else {
            // turn off
            image.src = "images/bulb_off.png";
            flicker.pause();
            lightHum.pause();
            lightHum.currentTime = 0;
        }
    }

    function hideScare() {
        scare.classList.remove("show");
        scareVid.pause();
        scareSnd.pause();
    }

    function scareChange() {
        clearTimeout(scareTimer); // cancel if the light goes off

        if (body.classList.contains("on")) {
            scareTimer = setTimeout(() => {
                lightHum.pause(); // sudden silence before the scare
                scare.classList.add("show");

                if (videoOk) {
                    // video has its own sound
                    scareVid.currentTime = 0;
                    let p = scareVid.play();
                    if (p && p.catch) {
                        p.catch(() => {
                            // video blocked or failed: fall back to the sound
                            videoOk = false;
                            safePlay(scareSnd);
                        });
                    }
                } else {
                    // no video file: black screen + scream sound
                    safePlay(scareSnd);
                }
            }, SCARE_DELAY);
        }
    }

    // hide the scare when it finishes
    scareVid.addEventListener("ended", hideScare);
    scareSnd.addEventListener("ended", () => {
        if (!videoOk) hideScare();
    });
});
