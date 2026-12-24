const gameScreen = document.getElementById('game-screen');
const roomTitle = document.getElementById('room-title');
const roomBg = document.getElementById('room-bg');
const hotspotsLayer = document.getElementById('hotspots-layer');
const player = document.getElementById('player');
const navControls = document.getElementById('nav-controls');
const dialogueBox = document.getElementById('dialogue-box');
const inventoryDisplay = document.getElementById('inventory');
const debugBtn = document.getElementById('debug-btn');
const jumpscareOverlay = document.getElementById('jumpscare-overlay');
const screamAudio = document.getElementById('scream-audio');

let currentRoom = 'bedroom';
let hasBone = false;
let fedDog = false;
let facingRight = true;
let debugMode = false;

// Toggle invisible hitbox outlines for testing
debugBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    debugMode = !debugMode;
    gameScreen.classList.toggle('debug-mode', debugMode);
    debugBtn.textContent = debugMode ? 'Boxes: ON' : 'Boxes: OFF';
});

// Room configurations with invisible hitboxes aligned to your background images
const rooms = {
    bedroom: {
        name: 'Bedroom',
        bg: 'bedroom.png',
        nav: [
            { label: 'Go to Living Room ➡', target: 'livingroom' }
        ],
        hitboxes: [
            {
                label: 'Mirror',
                left: '18%', top: '8%', width: '39%', height: '65%',
                onClick: () => "Looking good, boss. Sharp mustache, fresh Hawaiian shirt."
            },
            {
                label: 'Bed',
                left: '72%', top: '38%', width: '28%', height: '55%',
                onClick: () => "A super fancy white bed. No time to nap—the dog is waiting!"
            },
            {
                label: 'Rug',
                left: '16%', top: '75%', width: '56%', height: '22%',
                onClick: () => "Just a round woven rug. No bones hidden under here."
            }
        ]
    },
    livingroom: {
        name: 'Living Room',
        bg: 'livingroom.png',
        nav: [
            { label: '⬅ Bedroom', target: 'bedroom' },
            { label: 'Kitchen ➡', target: 'kitchen' },
            { label: 'Go Outside ⬇', target: 'outside' }
        ],
        hitboxes: [
            {
                label: 'Sunken Couch',
                left: '12%', top: '53%', width: '68%', height: '42%',
                onClick: () => "A sunken yellow pit couch with way too many pillows. Nothing between the cushions."
            },
            {
                label: 'Painting',
                left: '34%', top: '28%', width: '11%', height: '13%',
                onClick: () => "Modern art. I don't really get it."
            },
            {
                label: 'Balcony View',
                left: '51%', top: '18%', width: '48%', height: '38%',
                onClick: () => "Nice mountain view, terrible place to keep dog treats."
            }
        ]
    },
    kitchen: {
        name: 'Kitchen',
        bg: 'kitchen.png',
        nav: [
            { label: '⬅ Back to Living Room', target: 'livingroom' }
        ],
        hitboxes: [
            {
                label: 'Wood Fridge',
                left: '11%', top: '21%', width: '22%', height: '42%',
                onClick: () => {
                    if (!hasBone && !fedDog) {
                        hasBone = true;
                        inventoryDisplay.textContent = 'Inventory: 🦴 Bone';
                        return "You opened the wooden fridge and found a big juicy BONE! Time to go outside!";
                    } else if (hasBone) {
                        return "The fridge is empty now. You already got the bone!";
                    } else {
                        return "Just an empty fridge.";
                    }
                }
            },
            {
                label: 'Kitchen Island',
                left: '9%', top: '59%', width: '40%', height: '40%',
                onClick: () => "Marble countertop with a bowl of lemons. Dogs don't eat lemons."
            },
            {
                label: 'Stove',
                left: '42%', top: '44%', width: '15%', height: '24%',
                onClick: () => "A fancy stainless steel stove. Nothing cooking right now."
            }
        ]
    },
    outside: {
        name: 'Outside Yard',
        bg: 'outside.png',
        nav: [
            { label: '⬆ Go Back Inside', target: 'livingroom' }
        ],
        hitboxes: [
            {
                label: 'Big Tree',
                left: '2%', top: '5%', width: '38%', height: '55%',
                onClick: () => "A huge shady tree in the front yard."
            },
            {
                label: 'Bushes',
                left: '55%', top: '45%', width: '44%', height: '52%',
                onClick: () => "White roses and bushes. Something feels weird out here..."
            }
        ],
        sprites: [
            {
                id: 'dog-sprite',
                src: 'dog.png',
                alt: 'Dog',
                left: '42%', top: '56%', height: '22%',
                onClick: () => {
                    if (fedDog) {
                        return "He's just staring at you...";
                    }
                    if (!hasBone) {
                        return "Woof! Your dog looks hungry. Go search the kitchen fridge for a bone!";
                    }
                    // Give the bone to the dog!
                    hasBone = false;
                    fedDog = true;
                    inventoryDisplay.textContent = 'Inventory: Empty';
                    triggerDelayedJumpscare();
                    return "You gave the bone to your dog! Good boy! ...Wait why is he looking at you like that?";
                }
            }
        ]
    }
};

function movePlayer(x, y) {
    const rect = gameScreen.getBoundingClientRect();
    const currentX = player.offsetLeft;

    if (x < currentX && facingRight) {
        player.style.transform = 'translate(-50%, -85%) scaleX(-1)';
        facingRight = false;
    } else if (x > currentX && !facingRight) {
        player.style.transform = 'translate(-50%, -85%) scaleX(1)';
        facingRight = true;
    }

    const clampedX = Math.max(rect.width * 0.08, Math.min(rect.width * 0.92, x));
    const clampedY = Math.max(rect.height * 0.45, Math.min(rect.height * 0.88, y));

    player.style.left = clampedX + 'px';
    player.style.top = clampedY + 'px';
}

function loadRoom(roomKey) {
    currentRoom = roomKey;
    const room = rooms[roomKey];

    roomTitle.textContent = room.name;
    roomBg.src = room.bg;
    hotspotsLayer.innerHTML = '';
    navControls.innerHTML = '';

    // Create navigation buttons
    room.nav.forEach(navItem => {
        const btn = document.createElement('button');
        btn.className = 'nav-btn';
        btn.textContent = navItem.label;
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            loadRoom(navItem.target);
            dialogueBox.textContent = `Entered ${rooms[navItem.target].name}.`;
        });
        navControls.appendChild(btn);
    });

    // Create invisible hitboxes
    room.hitboxes.forEach(box => {
        const div = document.createElement('div');
        div.className = 'hitbox';
        div.setAttribute('data-label', box.label);
        div.style.left = box.left;
        div.style.top = box.top;
        div.style.width = box.width;
        div.style.height = box.height;

        div.addEventListener('click', (e) => {
            e.stopPropagation();
            const rect = gameScreen.getBoundingClientRect();
            const boxRect = div.getBoundingClientRect();
            const targetX = (boxRect.left - rect.left) + (boxRect.width / 2);
            const targetY = (boxRect.top - rect.top) + boxRect.height;

            movePlayer(targetX, targetY);
            dialogueBox.textContent = box.onClick();
        });

        hotspotsLayer.appendChild(div);
    });

    // Create visible sprites (like the Dog)
    if (room.sprites) {
        room.sprites.forEach(sp => {
            const img = document.createElement('img');
            img.id = sp.id;
            img.className = 'scene-sprite';
            img.src = sp.src;
            img.alt = sp.alt;
            img.style.left = sp.left;
            img.style.top = sp.top;
            img.style.height = sp.height;

            img.addEventListener('click', (e) => {
                e.stopPropagation();
                const rect = gameScreen.getBoundingClientRect();
                const spRect = img.getBoundingClientRect();
                const targetX = (spRect.left - rect.left) - 20;
                const targetY = (spRect.top - rect.top) + spRect.height;

                movePlayer(targetX, targetY);
                dialogueBox.textContent = sp.onClick();
            });

            hotspotsLayer.appendChild(img);
        });
    }
}

// Click anywhere on background to walk
gameScreen.addEventListener('click', (e) => {
    if (e.target.closest('button') || e.target.classList.contains('hitbox') || e.target.classList.contains('scene-sprite')) {
        return;
    }
    const rect = gameScreen.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    movePlayer(clickX, clickY);
});

// 10-second delayed jumpscare after giving the dog the bone
function triggerDelayedJumpscare() {
    screamAudio.muted = true;
    const audioUnlock = screamAudio.play();
    if (audioUnlock) {
        audioUnlock.then(() => {
            screamAudio.pause();
            screamAudio.currentTime = 0;
            screamAudio.muted = false;
        }).catch(err => {
            screamAudio.muted = false;
            console.log("Audio unlock blocked:", err);
        });
    }

    setTimeout(() => {
        jumpscareOverlay.classList.remove('hidden');
        screamAudio.currentTime = 0;
        screamAudio.play().catch(err => console.log("Audio play blocked:", err));
    }, 10000);
}

// Start in the bedroom
loadRoom('bedroom');
