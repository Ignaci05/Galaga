// ====================================================================
// Variables Globales
// ====================================================================
let nave;
let explosion;
let sonidoColision;
let sonidoMovimiento;
let sonidoTransporte;
let musicaFondo;
let musicaIniciada = false;

let estrellas = [];
let meteoritos = [];
let puntaje = 0;
let tiempoEntreMeteoritos = 100;
let contadorMeteoritos = 0;
let xRect, yRect;

let juegoTerminado = false;
let juegoIniciado = false; 
let pausado = false; // NUEVA variable para controlar la pausa

// Variables para botones (posiciones centradas)
let btnReiniciarX; 
let btnReiniciarY; 
let btnAncho = 150; 
let btnAltura = 40;

let btnIniciarX; 
let btnIniciarY; 

// Variables para el botón de PAUSA
let btnPausaX;
let btnPausaY = 20; // Fijo en la parte superior derecha
let btnPausaAncho = 80;
let btnPausaAltura = 30;


// ====================================================================
// PRELOAD: Carga asíncrona de recursos
// ====================================================================
function preload() {
    nave = loadImage("src/nave.png");
    explosion = loadImage("src/explosion.png");
    
    sonidoColision = loadSound("src/explosion.wav");
    sonidoMovimiento = loadSound("src/sonidoMov.wav");
    sonidoTransporte = loadSound("src/transporte.wav");
    musicaFondo = loadSound("src/loop.wav");
}


// ====================================================================
// SETUP: Inicialización y cálculo de posiciones centradas
// ====================================================================
function setup() {
    let canvas = createCanvas(600, 500); 
    canvas.parent('game-container');
    
    // Cálculo de posiciones centradas y fijas
    btnReiniciarX = width / 2 - btnAncho / 2;
    btnReiniciarY = height / 2 + 60;
    btnIniciarX = width / 2 - btnAncho / 2;
    btnIniciarY = height / 2 + 50;
    
    // Posición del botón de Pausa (Arriba a la derecha)
    btnPausaX = width - btnPausaAncho - 20; // 20px de margen derecho

    inicializarObjetos();
    noLoop(); 
}

// Función auxiliar para inicializar variables del juego
function inicializarObjetos() {
    estrellas = [];
    meteoritos = [];
    puntaje = 0;
    tiempoEntreMeteoritos = 100;
    contadorMeteoritos = 0;
    xRect = 10;
    yRect = height / 2 - 50;
    juegoTerminado = false;
    pausado = false; // Asegura que no inicie pausado
    
    for (let i = 0; i < 150; i++) {
        let x = random(width);
        let y = random(height);
        estrellas.push(new Particula(x, y));
    }
}


// ====================================================================
// DRAW: Bucle principal de dibujo y lógica
// ====================================================================
function draw() {
    background(0);

    // Dibuja las estrellas siempre (moviéndose incluso si el juego no ha iniciado)
    for (let i = 0; i < estrellas.length; i++) {
        estrellas[i].mover();
        estrellas[i].mostrar();
    }
    
    // ----------------------------------------------------
    // LÓGICA DEL JUEGO (SOLO si juegoIniciado es TRUE)
    // ----------------------------------------------------
    if (juegoIniciado && !juegoTerminado && !pausado) { // Condición de Pausa agregada
        
        // 1. Lógica de meteoritos
        contadorMeteoritos++;
        if (contadorMeteoritos >= tiempoEntreMeteoritos) {
            meteoritos.push(new Meteorito());
            contadorMeteoritos = 0;
            if (tiempoEntreMeteoritos > 10) {
                tiempoEntreMeteoritos -= 2;
            }
        }
        
        // 2. Mover, mostrar y verificar colisiones
        for (let i = meteoritos.length - 1; i >= 0; i--) {
            let m = meteoritos[i];
            m.mover();
            m.mostrar();

            // Verificar Colisiones
            if (m.estaFueraDePantalla()) {
                meteoritos.splice(i, 1);
                puntaje++;
            } else if (m.colisionNave(xRect, yRect, 95, 60)) {
                
                // *** JUEGO TERMINADO: Muestra explosión y detiene loop ***
                sonidoColision.amp(0.1);
                sonidoColision.play();
                musicaFondo.pause();
                
                explosion.resize(300, 300);
                image(explosion, width / 2 - 150, height / 2 - 150);
                fill(255, 0, 0);
                textSize(32);
                text("¡Colisión!", width / 2 - 60, height / 2 - 40);
                
                juegoTerminado = true;
                noLoop(); // Detiene el draw() y pasa a mostrarPantallaFinal
            }
        }

        // 3. Dibujar Nave y Campo Invisible
        fill(0, 150, 200, 50);
        stroke(0);
        rect(xRect, yRect, 95, 60);
        image(nave, xRect, yRect, 95, 60);

    }
    
    // ----------------------------------------------------
    // ELEMENTOS FIJOS (Puntaje y Botón de Pausa)
    // ----------------------------------------------------
    if (juegoIniciado && !juegoTerminado) {
        mostrarPuntaje(); // Puntaje mejorado
        dibujarBotonPausa();
    }
    
    // ----------------------------------------------------
    // PANTALLAS DE ESTADO
    // ----------------------------------------------------
    
    if (!juegoIniciado) {
        mostrarPantallaInicio();
    }
    
    if (juegoTerminado) {
        mostrarPantallaFinal();
    }
    
    if (pausado) {
        mostrarPantallaPausa();
    }
}

// Función para mostrar el puntaje con mejor visibilidad
function mostrarPuntaje() {
    // Fondo semitransparente para que el puntaje destaque
    fill(20, 20, 20, 180); 
    noStroke();
    rect(15, 15, 130, 30, 5); // Rectángulo alrededor del texto
    
    // Texto del puntaje
    fill(255);
    textSize(20);
    textAlign(LEFT, TOP);
    text("Puntaje: " + puntaje, 20, 20);
}

// Función para dibujar el botón de Pausa/Reanudar
function dibujarBotonPausa() {
    let etiqueta = pausado ? "Reanudar" : "Pausar";
    let colorBtn = pausado ? color(0, 200, 0) : color(200, 100, 0); // Verde si está pausado, Naranja si está activo

    fill(colorBtn);
    rect(btnPausaX, btnPausaY, btnPausaAncho, btnPausaAltura, 5);
    
    fill(255);
    textSize(16);
    textAlign(CENTER, CENTER);
    text(etiqueta, btnPausaX + btnPausaAncho / 2, btnPausaY + btnPausaAltura / 2);
}

// Función para mostrar la pantalla de Pausa
function mostrarPantallaPausa() {
    // Capa de oscurecimiento (semi-transparente)
    fill(0, 0, 0, 150); 
    rect(0, 0, width, height); 
    
    textAlign(CENTER, CENTER);
    fill(255, 255, 0); // Texto amarillo para Pausa
    textSize(50);
    text("PAUSA", width / 2, height / 2 - 50);
    
    fill(255);
    textSize(20);
    text("Presiona el botón o 'P' para continuar", width / 2, height / 2 + 10);
}


// Función para dibujar el botón de INICIAR
function mostrarPantallaInicio() {
    textAlign(CENTER, CENTER);
    
    fill(255);
    textSize(40);
    text("NAVE ESPACIAL", width / 2, height / 2 - 40);

    fill(0, 150, 0); 
    rect(btnIniciarX, btnIniciarY, btnAncho, btnAltura, 10);
    fill(255);
    textSize(20);
    text("Iniciar Juego", btnIniciarX + btnAncho / 2, btnIniciarY + btnAltura / 2);
}

// Función para dibujar la pantalla de PÉRDIDA y el botón de REINICIAR (Centrado)
function mostrarPantallaFinal() {
    textAlign(CENTER, CENTER);
    
    fill (255);
    textSize (30);
    text ("Puntaje Final: "+ puntaje, width / 2, height / 2 + 25);

    // Botón de Reinicio (Centrado)
    fill(255, 0, 0); 
    rect(btnReiniciarX, btnReiniciarY, btnAncho, btnAltura, 10);
    fill(255);
    textSize(20);
    text("Reiniciar", btnReiniciarX + btnAncho / 2, btnReiniciarY + btnAltura / 2);
}


// ====================================================================
// CLASES (Sin Cambios)
// ====================================================================

class Particula {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.brillo = random(100, 255);
        this.velocidadBrillo = random(0.5, 2);
        this.velocidades();
    }
    velocidades() { this.velX = random(-3, -1); }
    mover() {
        this.x += this.velX;
        if (this.x < 0) {
            this.x = width;
            this.y = random(height);
            this.velocidades();
        }
        this.brillo += this.velocidadBrillo;
        if (this.brillo > 255 || this.brillo < 100) {
            this.velocidadBrillo *= -1;
            this.brillo = constrain(this.brillo, 100, 255);
        }
    }
    mostrar() {
        noStroke();
        fill(255, 255, 255, this.brillo);
        ellipse(this.x, this.y, 5, 5);
    }
}

class Meteorito {
    constructor() {
        this.x = new Array(3);
        this.y = new Array(3);
        this.velX = random(-3, -1.0);
        let baseY = random(50, height - 50);
        let baseX = width + random(0, 100);
        for (let i = 0; i < 3; i++) {
            this.x[i] = baseX + random(-20, 30);
            this.y[i] = baseY + random(-20, 30);
        }
    }
    mover() {
        for (let i = 0; i < 3; i++) {
            this.x[i] += this.velX;
        }
    }
    mostrar() {
        stroke(255);
        fill(150, 150, 150);
        for (let i = 0; i < 3; i++) {
            ellipse(this.x[i], this.y[i], 20, 20);
        }
    }
    estaFueraDePantalla() {
        return this.x[0] < -20 && this.x[1] < -20 && this.x[2] < -20;
    }
    colisionNave(nx, ny, ancho, alto) {
        for (let i = 0; i < 3; i++) {
            if (this.x[i] >= nx && this.x[i] <= nx + ancho &&
                this.y[i] >= ny && this.y[i] <= ny + alto) {
                return true;
            }
        }
        return false;
    }
}


// ====================================================================
// MANEJO DE EVENTOS (Actualizado para Pausa y Reanudar)
// ====================================================================

function mousePressed() {
    // 1. Lógica para el botón de INICIAR
    if (!juegoIniciado && !juegoTerminado) {
        if (mouseX >= btnIniciarX && mouseX <= btnIniciarX + btnAncho &&
            mouseY >= btnIniciarY && mouseY <= btnIniciarY + btnAltura) {
            iniciarJuego();
        }
    }
    
    // 2. Lógica para el botón de REINICIAR (solo si el juego terminó)
    if (juegoTerminado) {
        if (mouseX >= btnReiniciarX && mouseX <= btnReiniciarX + btnAncho &&
            mouseY >= btnReiniciarY && mouseY <= btnReiniciarY + btnAltura) {
            reiniciarJuego();
        }
    }
    
    // 3. Lógica para el botón de PAUSA/REANUDAR (solo si el juego está iniciado y no terminado)
    if (juegoIniciado && !juegoTerminado) {
        if (mouseX >= btnPausaX && mouseX <= btnPausaX + btnPausaAncho &&
            mouseY >= btnPausaY && mouseY <= btnPausaY + btnPausaAltura) {
            togglePausa();
        }
    }
}

function iniciarJuego() {
    juegoIniciado = true;
    juegoTerminado = false;
    pausado = false;
    
    if (!musicaFondo.isPlaying()) {
        musicaFondo.loop();
        musicaFondo.amp(0.25);
    }
    loop(); 
}

function reiniciarJuego() {
    inicializarObjetos(); 
    iniciarJuego(); 
}

function togglePausa() {
    if (!juegoTerminado) {
        pausado = !pausado; // Cambia el estado
        
        if (pausado) {
            noLoop(); // Detiene el bucle draw
            musicaFondo.pause();
        } else {
            loop(); // Reanuda el bucle draw
            musicaFondo.loop(); // Reanuda la música (o usa .play() si no está configurada para loop)
        }
    }
}

function keyPressed() {
    // Pausa con la tecla 'P'
    if (key == 'p' || key == 'P') {
        if (juegoIniciado && !juegoTerminado) {
            togglePausa();
        }
    }
    
    // Solo permitir movimiento si el juego está activo y NO pausado
    if (juegoIniciado && !juegoTerminado && !pausado) {
        if (keyCode == LEFT_ARROW && xRect > 0) {
            xRect -= 25;
            sonidoMovimiento.play();
        }

        if (keyCode == RIGHT_ARROW && xRect + 95 < width) {
            xRect += 25;
            sonidoMovimiento.play();
        }

        if (keyCode == UP_ARROW && yRect > 0) {
            yRect -= 25;
            sonidoMovimiento.play();
        }

        if (keyCode == DOWN_ARROW && yRect + 60 < height) {
            yRect += 25;
            sonidoMovimiento.play();
        }

        if (key == 't' || key == 'T') {
            xRect = random(width - 95);
            yRect = random(height - 60);
            sonidoTransporte.play();
        }
    }
}