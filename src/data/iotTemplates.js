/**
 * Pustaka Template Pembelajaran Arduino & IoT — Permata AI IoT Studio (Wokwi-Style).
 * Koordinat pin & jalur kabel orthogonal disesuaikan presisi dengan pin header Arduino Uno R3 / ESP32.
 */

export const IOT_TEMPLATES = [
  {
    id: 'wokwi-arcade-dino',
    title: 'Arcade Counter & OLED SSD1306',
    subtitle: 'Arduino Uno + TM1637 7-Segment + OLED SSD1306 + Rotary KY-040 + Buzzer',
    level: 'Menengah',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'I2C OLED + 2-Wire TM1637 + Quadrature Encoder',
    estimatedTime: '20 Menit',
    description:
      'Proyek mini-game & dashboard lengkap ala Wokwi! Menggabungkan layar grafis OLED SSD1306 (I2C A4/A5), tampilan skor 4-Digit 7-Segment TM1637 (pin D5/D6), kontrol putar/tombol Rotary Encoder KY-040 (pin D2/D3/D4), dan efek suara Piezo Buzzer (pin D10).',
    learningObjectives: [
      'Menghubungkan beberapa modul sekaligus (OLED I2C, TM1637, Encoder, Buzzer) ke Arduino Uno',
      'Membaca sinyal quadrature CLK & DT dari Rotary Encoder KY-040',
      'Menampilkan grafis skor real-time di OLED SSD1306 dan angka 4-digit di TM1637',
    ],
    defaultInputs: {
      encoderValue: 12,
      buttonPressed: false,
    },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P (5V / 16MHz)',
        role: 'Mainboard Mikrokontroler Utama',
        x: 55,
        y: 155,
        pins: [
          { pin: 'A4 (SDA) & A5 (SCL)', target: 'Bus I2C OLED SSD1306' },
          { pin: 'D5 (DIO) & D6 (CLK)', target: 'Modul 4-Digit TM1637' },
          { pin: 'D2, D3, D4', target: 'CLK, SW, DT Rotary Encoder KY-040' },
          { pin: 'D10 (PWM)', target: 'Positif Piezo Buzzer' },
          { pin: '5V & GND', target: 'Catu Daya ke seluruh modul' },
        ],
        specs: '14 Digital I/O (6 PWM), 6 Analog Input, Clock 16MHz, Flash 32KB, SRAM 2KB.',
        functionSummary:
          'Menjadi pusat pemrosesan yang membaca putaran KY-040, menghitung skor mini-game, menggambar frame pada OLED SSD1306, memperbarui angka 7-segment TM1637, dan membunyikan Buzzer.',
      },
      {
        id: 'tm1637-display',
        type: 'tm1637',
        name: '4-Digit 7-Segment TM1637',
        partNumber: 'TM1637 Red 0.36"',
        role: 'Layar Skor Angka 4 Digit',
        x: 265,
        y: 35,
        pins: [
          { pin: 'CLK', target: 'Pin Digital D6 Arduino' },
          { pin: 'DIO', target: 'Pin Digital D5 Arduino' },
          { pin: 'VCC', target: 'Pin 5V Arduino' },
          { pin: 'GND', target: 'Pin GND Arduino' },
        ],
        specs: 'Driver IC TM1637 (hanya butuh 2 pin data CLK & DIO), tegangan 3.3V–5.5V.',
        functionSummary:
          'Menampilkan angka skor/counter 4 digit berwarna merah terang secara real-time hanya dengan 2 jalur komunikasi serial sinkron.',
      },
      {
        id: 'buzzer-main',
        type: 'buzzer',
        name: 'Piezo Buzzer',
        partNumber: 'Piezo Speaker 5V',
        role: 'Aktuator Efek Suara (Audio Feedback)',
        x: 455,
        y: 38,
        pins: [
          { pin: 'Terminal 1 (-)', target: 'Pin GND Arduino' },
          { pin: 'Terminal 2 (+)', target: 'Pin Digital D10 (PWM)' },
        ],
        specs: 'Menghasilkan nada audio via fungsi tone(10, freq, durasi).',
        functionSummary:
          'Mengeluarkan bunyi klik atau nada skor ketika encoder diputar atau tombol aksi ditekan.',
      },
      {
        id: 'oled-ssd1306',
        type: 'oled',
        name: 'OLED Display SSD1306 (128×64)',
        partNumber: 'SSD1306 I2C 0.96"',
        role: 'Layar Grafis & Status Sistem',
        x: 395,
        y: 145,
        pins: [
          { pin: 'GND', target: 'GND Arduino' },
          { pin: 'VCC', target: '5V Arduino' },
          { pin: 'SCL', target: 'Pin A5 (SCL) Arduino' },
          { pin: 'SDA', target: 'Pin A4 (SDA) Arduino' },
        ],
        specs: 'Resolusi 128×64 piksel monokrom, komunikasi I2C (alamat 0x3C), tanpa backlight.',
        functionSummary:
          'Menampilkan animasi grafis Dino / level bar, nilai encoder, serta status game secara tajam.',
      },
      {
        id: 'ky040-encoder',
        type: 'encoder',
        name: 'Rotary Encoder KY-040',
        partNumber: 'KY-040 Incremental + Push Switch',
        role: 'Input Putar 360° & Tombol Klik',
        x: 345,
        y: 268,
        pins: [
          { pin: 'CLK', target: 'Pin D2 (Interrupt)' },
          { pin: 'DT', target: 'Pin D4' },
          { pin: 'SW', target: 'Pin D3 (Tombol Tekan)' },
          { pin: '+', target: '5V Arduino' },
          { pin: 'GND', target: 'GND Arduino' },
        ],
        specs: '20 pulsa per putaran penuh (360°), dilengkapi saklar tekan terintegrasi (SW).',
        functionSummary:
          'Mendeteksi arah putaran searah/berlawanan jarum jam untuk menaik-turunkan nilai atau menggerakkan karakter, serta tombol tekan untuk lompat/reset.',
      },
    ],
    wires: [
      { points: '164,163 164,22 505,22 505,98 485,98', color: '#a855f7', label: 'D10 → Buzzer +' },
      { points: '136,163 136,115 470,115 470,98', color: '#1e293b', label: 'GND → Buzzer -' },
      { points: '195,163 195,18 395,18 395,55 375,55', color: '#22c55e', label: 'D6 → TM1637 CLK' },
      { points: '202,163 202,28 386,28 386,65 375,65', color: '#16a34a', label: 'D5 → TM1637 DIO' },
      { points: '150,292 150,335 535,335 535,75 375,75', color: '#ef4444', label: '5V → TM1637 VCC' },
      { points: '157,292 157,344 545,344 545,85 375,85', color: '#334155', label: 'GND → TM1637 GND' },
      { points: '223,163 223,132 325,132 325,280 345,280', color: '#f97316', label: 'D2 → KY040 CLK' },
      { points: '209,163 209,140 315,140 315,290 345,290', color: '#eab308', label: 'D4 → KY040 DT' },
      { points: '216,163 216,148 305,148 305,300 345,300', color: '#94a3b8', label: 'D3 → KY040 SW' },
      { points: '223,292 223,320 450,320 450,152', color: '#22c55e', label: 'A4 (SDA) → OLED SDA' },
      { points: '230,292 230,312 440,312 440,152', color: '#3b82f6', label: 'A5 (SCL) → OLED SCL' },
    ],
    diagramJson: `{
  "version": 1,
  "author": "Permata AI IoT Studio",
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 155, "left": 55 },
    { "type": "wokwi-tm1637-7segment", "id": "sevseg1", "top": 35, "left": 265, "attrs": { "color": "red" } },
    { "type": "board-ssd1306", "id": "oled1", "top": 145, "left": 395 },
    { "type": "wokwi-ky-040", "id": "encoder1", "top": 268, "left": 345 },
    { "type": "wokwi-buzzer", "id": "bz1", "top": 38, "left": 455 }
  ],
  "connections": [
    [ "sevseg1:CLK", "uno:6", "green" ],
    [ "sevseg1:DIO", "uno:5", "green" ],
    [ "oled1:SDA", "uno:A4", "green" ],
    [ "oled1:SCL", "uno:A5", "blue" ],
    [ "encoder1:CLK", "uno:2", "orange" ],
    [ "encoder1:DT", "uno:4", "gold" ],
    [ "encoder1:SW", "uno:3", "gray" ],
    [ "bz1:2", "uno:10", "purple" ]
  ]
}`,
    code: `// Template 1: Arcade Counter & Dino OLED (Arduino Uno + TM1637 + SSD1306 + KY-040 + Buzzer)
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <TM1637Display.h>

#define ENC_CLK 2
#define ENC_SW  3
#define ENC_DT  4
#define SEG_DIO 5
#define SEG_CLK 6
#define BUZZER  10

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
TM1637Display sevseg(SEG_CLK, SEG_DIO);

int score = 12;
int lastClk = HIGH;

void setup() {
  Serial.begin(9600);
  pinMode(ENC_CLK, INPUT);
  pinMode(ENC_DT, INPUT);
  pinMode(ENC_SW, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);

  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  sevseg.setBrightness(0x0f);
  sevseg.showNumberDec(score, true);
  Serial.println("Arcade Display Siap! Putar KY-040 atau tekan SW.");
}

void loop() {
  int clk = digitalRead(ENC_CLK);
  if (clk != lastClk && clk == LOW) {
    score += (digitalRead(ENC_DT) != clk) ? 1 : -1;
    score = constrain(score, 0, 9999);
    sevseg.showNumberDec(score, true);
    tone(BUZZER, 980, 40);
    Serial.print("Skor Baru: "); Serial.println(score);
  }
  lastClk = clk;

  if (digitalRead(ENC_SW) == LOW) {
    tone(BUZZER, 1500, 120);
    Serial.println("TOMBOL AKSI DITEKAN!");
    delay(200);
  }
}`,
  },
  {
    id: 'led-button-control',
    title: 'LED Blink & Push Button',
    subtitle: 'Dasar Digital GPIO, Resistor 220Ω & INPUT_PULLUP',
    level: 'Pemula',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'Digital GPIO (5V)',
    estimatedTime: '10 Menit',
    description:
      'Pelajari cara kerja pin digital OUTPUT untuk menyalakan LED melalui resistor 220Ω serta membaca input tombol (Push Button) dengan resistor internal INPUT_PULLUP agar sinyal stabil.',
    learningObjectives: [
      'Memahami fungsi pinMode(OUTPUT) dan pinMode(INPUT_PULLUP)',
      'Menghitung peran resistor 220Ω agar LED tidak terbakar',
      'Menerapkan debouncing & toggle state pada tombol fisik',
    ],
    defaultInputs: {
      buttonPressed: false,
      autoBlink: true,
    },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P (5V / 16MHz)',
        role: 'Mikrokontroler Utama',
        x: 55,
        y: 155,
        pins: [
          { pin: 'D13', target: 'Anoda LED Merah via Resistor 220Ω' },
          { pin: 'D2', target: 'Kaki 1 Push Button (INPUT_PULLUP)' },
          { pin: 'GND', target: 'Katoda LED & Kaki 2 Push Button' },
        ],
        specs: 'Tegangan 5V, 14 Digital I/O (6 PWM), 6 Analog Input.',
        functionSummary:
          'Membaca logika HIGH/LOW dari tombol di pin D2 dan mengatur tegangan 5V di pin D13 untuk menyalakan LED.',
      },
      {
        id: 'resistor-r1',
        type: 'resistor',
        name: 'Resistor 220Ω (R1)',
        partNumber: 'Carbon Film 220 Ohm 1/4W',
        role: 'Pembatas Arus LED',
        x: 315,
        y: 95,
        pins: [
          { pin: 'Kaki A', target: 'Pin Digital D13' },
          { pin: 'Kaki B', target: 'Anoda (+) LED Merah' },
        ],
        specs: 'Resistansi 220Ω ±5%, menjaga arus LED aman di ~13.6 mA.',
        functionSummary:
          'Mencegah arus berlebih dari pin D13 merusak LED.',
      },
      {
        id: 'led-red',
        type: 'led',
        color: 'red',
        name: 'LED Merah 5mm',
        partNumber: 'LED-5MM-RED',
        role: 'Indikator Visual',
        x: 445,
        y: 72,
        pins: [
          { pin: 'Anoda (+)', target: 'Resistor R1 (dari D13)' },
          { pin: 'Katoda (-)', target: 'GND Arduino' },
        ],
        specs: 'Forward Voltage 2.0V, Arus 15–20mA.',
        functionSummary: 'Menyala merah ketika pin D13 berlogika HIGH (5V).',
      },
      {
        id: 'push-button',
        type: 'button',
        name: 'Tactile Push Button',
        partNumber: 'SW-PUSH-6x6mm',
        role: 'Input Saklar Sesaat',
        x: 375,
        y: 230,
        pins: [
          { pin: 'Pin A', target: 'Pin Digital D2' },
          { pin: 'Pin B', target: 'GND Arduino' },
        ],
        specs: 'Normally Open (NO). Saat ditekan menghubungkan D2 ke GND (LOW).',
        functionSummary: 'Mengirim sinyal input digital ke pin D2 ketika ditekan pengguna.',
      },
    ],
    wires: [
      { points: '143,163 143,109 315,109', color: '#ef4444', label: 'D13 → R1' },
      { points: '385,109 461,109 461,125', color: '#f97316', label: 'R1 → LED+' },
      { points: '473,125 473,142 136,142 136,163', color: '#334155', label: 'LED- → GND' },
      { points: '223,163 223,253 375,253', color: '#3b82f6', label: 'D2 → BTN' },
      { points: '431,253 450,253 450,320 157,320 157,292', color: '#334155', label: 'BTN → GND' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 155, "left": 55 },
    { "type": "wokwi-resistor", "id": "r1", "top": 95, "left": 315, "attrs": { "value": "220" } },
    { "type": "wokwi-led", "id": "led1", "top": 72, "left": 445, "attrs": { "color": "red" } },
    { "type": "wokwi-pushbutton", "id": "btn1", "top": 230, "left": 375 }
  ]
}`,
    code: `// Template 2: LED Blink & Kontrol Push Button (Arduino Uno)
const int PIN_LED = 13;
const int PIN_BUTTON = 2;

bool ledState = false;

void setup() {
  Serial.begin(9600);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  Serial.println("Sistem Siap: Tekan tombol atau aktifkan Auto Blink.");
}

void loop() {
  if (digitalRead(PIN_BUTTON) == LOW) {
    ledState = !ledState;
    digitalWrite(PIN_LED, ledState ? HIGH : LOW);
    Serial.println(ledState ? "LED: ON" : "LED: OFF");
    delay(250);
  }
}`,
  },
  {
    id: 'traffic-light',
    title: 'Lampu Lalu Lintas Pintar',
    subtitle: 'State Machine 3 LED (Merah, Kuning, Hijau) + Tombol Pejalan Kaki',
    level: 'Pemula',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'Multi-GPIO State Machine',
    estimatedTime: '15 Menit',
    description:
      'Simulasi persimpangan lalu lintas dengan 3 LED dan tombol penyeberangan pejalan kaki menggunakan Finite State Machine (FSM).',
    learningObjectives: [
      'Merancang Finite State Machine (Hijau → Kuning → Merah)',
      'Mengatur transisi fase secara aman tanpa konflik lampu',
    ],
    defaultInputs: { pedestrianRequest: false },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P',
        role: 'Pengontrol Fase Lampu',
        x: 55,
        y: 155,
        pins: [
          { pin: 'D13', target: 'LED Merah' },
          { pin: 'D12', target: 'LED Kuning' },
          { pin: 'D11', target: 'LED Hijau' },
          { pin: 'D2', target: 'Tombol Pejalan Kaki' },
        ],
        specs: 'Tegangan 5V, kontrol sekuensial berbasis state.',
        functionSummary: 'Mengelola urutan waktu nyala lampu merah, kuning, dan hijau.',
      },
      {
        id: 'led-red',
        type: 'led',
        color: 'red',
        name: 'LED Merah (Stop)',
        partNumber: 'LED-5MM-RED',
        role: 'Indikator Berhenti (D13)',
        x: 340,
        y: 55,
        pins: [{ pin: 'Anoda', target: 'D13' }, { pin: 'Katoda', target: 'GND' }],
        specs: 'Aktif saat fase MERAH.',
        functionSummary: 'Menandakan arus kendaraan wajib berhenti.',
      },
      {
        id: 'led-yellow',
        type: 'led',
        color: 'amber',
        name: 'LED Kuning (Siap)',
        partNumber: 'LED-5MM-YELLOW',
        role: 'Indikator Transisi (D12)',
        x: 420,
        y: 55,
        pins: [{ pin: 'Anoda', target: 'D12' }, { pin: 'Katoda', target: 'GND' }],
        specs: 'Aktif 2 detik sebelum Merah.',
        functionSummary: 'Peringatan transisi lampu hijau menuju merah.',
      },
      {
        id: 'led-green',
        type: 'led',
        color: 'green',
        name: 'LED Hijau (Jalan)',
        partNumber: 'LED-5MM-GREEN',
        role: 'Indikator Jalan (D11)',
        x: 500,
        y: 55,
        pins: [{ pin: 'Anoda', target: 'D11' }, { pin: 'Katoda', target: 'GND' }],
        specs: 'Aktif saat jalur kendaraan lancar.',
        functionSummary: 'Menandakan kendaraan boleh melaju.',
      },
      {
        id: 'ped-button',
        type: 'button',
        name: 'Tombol Pejalan Kaki',
        partNumber: 'SW-PEDESTRIAN',
        role: 'Pemicu Penyeberangan (D2)',
        x: 390,
        y: 235,
        pins: [{ pin: 'Pin A', target: 'D2' }, { pin: 'Pin B', target: 'GND' }],
        specs: 'INPUT_PULLUP aktif rendah (LOW).',
        functionSummary: 'Mempercepat transisi lampu menjadi merah bagi penyeberang.',
      },
    ],
    wires: [
      { points: '143,163 143,130 356,130 356,110', color: '#ef4444', label: 'D13 → Merah' },
      { points: '150,163 150,122 436,122 436,110', color: '#eab308', label: 'D12 → Kuning' },
      { points: '157,163 157,114 516,114 516,110', color: '#22c55e', label: 'D11 → Hijau' },
      { points: '223,163 223,258 390,258', color: '#3b82f6', label: 'D2 → Tombol' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 155, "left": 55 },
    { "type": "wokwi-led", "id": "led_r", "top": 55, "left": 340, "attrs": { "color": "red" } },
    { "type": "wokwi-led", "id": "led_y", "top": 55, "left": 420, "attrs": { "color": "yellow" } },
    { "type": "wokwi-led", "id": "led_g", "top": 55, "left": 500, "attrs": { "color": "green" } },
    { "type": "wokwi-pushbutton", "id": "btn_ped", "top": 235, "left": 390 }
  ]
}`,
    code: `// Template 3: Lampu Lalu Lintas Pintar + Tombol Penyeberangan
const int LED_RED = 13, LED_YELLOW = 12, LED_GREEN = 11, BTN_CROSS = 2;

void setLights(bool r, bool y, bool g) {
  digitalWrite(LED_RED, r); digitalWrite(LED_YELLOW, y); digitalWrite(LED_GREEN, g);
}

void setup() {
  Serial.begin(9600);
  pinMode(LED_RED, OUTPUT); pinMode(LED_YELLOW, OUTPUT);
  pinMode(LED_GREEN, OUTPUT); pinMode(BTN_CROSS, INPUT_PULLUP);
  setLights(false, false, true);
}

void loop() {
  // Siklus State Machine: GREEN -> YELLOW -> RED
}`,
  },
  {
    id: 'ultrasonic-servo-gate',
    title: 'Palang Pintu (HC-SR04 + Servo SG90)',
    subtitle: 'Sensor Ultrasonik Jarak, PWM Servo 0°–90° & Piezo Buzzer',
    level: 'Menengah',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'Ultrasonic + 50Hz PWM',
    estimatedTime: '20 Menit',
    description:
      'Palang parkir otomatis berbasis sensor ultrasonik HC-SR04 yang memicu motor servo SG90 membuka palang 90° dan membunyikan buzzer saat kendaraan mendekat < 30 cm.',
    learningObjectives: [
      'Menghitung jarak pantul gelombang suara (343 m/s)',
      'Mengendalikan sudut servo dengan library <Servo.h>',
    ],
    defaultInputs: { distanceCm: 65 },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P',
        role: 'Controller Ultrasonik & PWM Servo',
        x: 55,
        y: 155,
        pins: [
          { pin: 'D7 / D6', target: 'TRIG / ECHO HC-SR04' },
          { pin: 'D9 (PWM)', target: 'Signal Servo SG90' },
          { pin: 'D4', target: 'Piezo Buzzer' },
        ],
        specs: 'Timer PWM 50Hz untuk menggerakkan motor servo presisi.',
        functionSummary: 'Menghitung jarak kendaraan dan mengatur sudut bukaan palang.',
      },
      {
        id: 'hc-sr04',
        type: 'ultrasonic',
        name: 'Sensor Ultrasonik HC-SR04',
        partNumber: 'HC-SR04 (2cm - 400cm)',
        role: 'Sensor Jarak Non-Kontak',
        x: 330,
        y: 48,
        pins: [
          { pin: 'VCC', target: '5V' },
          { pin: 'TRIG', target: 'D7' },
          { pin: 'ECHO', target: 'D6' },
          { pin: 'GND', target: 'GND' },
        ],
        specs: 'Frekuensi 40kHz, jangkauan 2–400cm.',
        functionSummary: 'Mengukur jarak objek di depan gerbang menggunakan gelombang ultrasonik.',
      },
      {
        id: 'servo-sg90',
        type: 'servo',
        name: 'Micro Servo SG90',
        partNumber: 'TowerPro SG90',
        role: 'Aktuator Palang Parkir',
        x: 425,
        y: 185,
        pins: [{ pin: 'Signal', target: 'D9 (PWM)' }, { pin: 'VCC/GND', target: '5V/GND' }],
        specs: 'Sudut 0°–180°, torsi 1.8 kg·cm.',
        functionSummary: 'Memutar lengan palang naik 90° saat kendaraan terdeteksi.',
      },
      {
        id: 'buzzer-alert',
        type: 'buzzer',
        name: 'Piezo Buzzer 5V',
        partNumber: 'Piezo Buzzer',
        role: 'Indikator Suara',
        x: 325,
        y: 255,
        pins: [{ pin: '+', target: 'D4' }, { pin: '-', target: 'GND' }],
        specs: 'Output suara 85dB.',
        functionSummary: 'Berbunyi singkat ketika palang mulai terbuka.',
      },
    ],
    wires: [
      { points: '188,163 188,125 385,125 385,105', color: '#06b6d4', label: 'D7 → TRIG' },
      { points: '195,163 195,133 400,133 400,105', color: '#8b5cf6', label: 'D6 → ECHO' },
      { points: '171,163 171,142 425,142 425,215', color: '#f97316', label: 'D9 → Servo' },
      { points: '209,163 209,280 325,280', color: '#ec4899', label: 'D4 → Buzzer' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 155, "left": 55 },
    { "type": "wokwi-hc-sr04", "id": "ultrasonic1", "top": 48, "left": 330 },
    { "type": "wokwi-servo", "id": "servo1", "top": 185, "left": 425 },
    { "type": "wokwi-buzzer", "id": "bz1", "top": 255, "left": 325 }
  ]
}`,
    code: `// Template 4: Palang Pintu Otomatis (HC-SR04 + Servo SG90 + Buzzer)
#include <Servo.h>

const int TRIG_PIN = 7, ECHO_PIN = 6, SERVO_PIN = 9, BUZZER_PIN = 4;
Servo gateServo;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT); pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  gateServo.attach(SERVO_PIN);
  gateServo.write(0);
}

void loop() {
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10); digitalWrite(TRIG_PIN, LOW);
  float dist = (pulseIn(ECHO_PIN, HIGH) * 0.0343) / 2.0;
  if (dist > 0 && dist < 30.0) {
    gateServo.write(90);
    tone(BUZZER_PIN, 1200, 150);
  } else {
    gateServo.write(0);
  }
  delay(200);
}`,
  },
  {
    id: 'smart-climate-lcd',
    title: 'Suhu DHT22 + LCD I2C + Kipas Relay',
    subtitle: 'Protokol I2C (0x27), Sensor DHT22 & Isolasi Modul Relay 5V',
    level: 'Menengah',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'I2C Bus + Single-Wire',
    estimatedTime: '25 Menit',
    description:
      'Kendali kipas pendingin otomatis berbasis sensor suhu DHT22, layar LCD 16x2 I2C, dan modul Relay 5V.',
    learningObjectives: [
      'Memahami komunikasi 2-kabel I2C (SDA A4 / SCL A5)',
      'Mengontrol beban motor/kipas melalui saklar Relay',
    ],
    defaultInputs: { temperature: 27.5, humidity: 62 },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P',
        role: 'I2C Master & Pengontrol Iklim',
        x: 55,
        y: 155,
        pins: [
          { pin: 'A4 / A5', target: 'SDA / SCL LCD 16x2' },
          { pin: 'D2', target: 'DATA DHT22' },
          { pin: 'D8', target: 'IN Relay 5V' },
        ],
        specs: 'Komunikasi I2C 100kHz ke modul PCF8574 LCD.',
        functionSummary: 'Membaca sensor DHT22, menampilkan ke LCD, dan mengaktifkan Relay kipas.',
      },
      {
        id: 'dht22-sensor',
        type: 'dht22',
        name: 'Sensor DHT22',
        partNumber: 'AM2302 / DHT22',
        role: 'Sensor Suhu & Kelembaban',
        x: 315,
        y: 42,
        pins: [{ pin: 'VCC', target: '5V' }, { pin: 'DATA', target: 'D2' }, { pin: 'GND', target: 'GND' }],
        specs: 'Suhu -40°C..+80°C (±0.5°C), Kelembaban 0–100%.',
        functionSummary: 'Mengirim pembacaan suhu & kelembaban digital ke Arduino.',
      },
      {
        id: 'lcd-1602',
        type: 'lcd1602',
        name: 'LCD 16x2 Modul I2C',
        partNumber: 'HD44780 + PCF8574',
        role: 'Layar Informasi 16×2',
        x: 390,
        y: 135,
        pins: [{ pin: 'SDA', target: 'A4' }, { pin: 'SCL', target: 'A5' }],
        specs: 'Alamat I2C 0x27.',
        functionSummary: 'Menampilkan suhu, kelembaban, dan status kipas secara langsung.',
      },
      {
        id: 'relay-fan',
        type: 'relay',
        name: 'Modul Relay 5V + Kipas',
        partNumber: 'SRD-05VDC-SL-C',
        role: 'Saklar Beban Kipas',
        x: 345,
        y: 255,
        pins: [{ pin: 'IN', target: 'D8' }, { pin: 'COM/NO', target: 'Motor Kipas' }],
        specs: 'Optocoupler isolation, maks 10A 250VAC.',
        functionSummary: 'Menyalakan kipas otomatis ketika suhu mencapai >= 30°C.',
      },
    ],
    wires: [
      { points: '223,163 223,130 345,130 345,115', color: '#eab308', label: 'D2 → DHT22' },
      { points: '223,292 223,320 430,320 430,210', color: '#22c55e', label: 'A4 (SDA) → LCD' },
      { points: '230,292 230,312 420,312 420,210', color: '#3b82f6', label: 'A5 (SCL) → LCD' },
      { points: '178,163 178,142 325,142 325,280 345,280', color: '#ef4444', label: 'D8 → Relay IN' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 155, "left": 55 },
    { "type": "wokwi-dht22", "id": "dht1", "top": 42, "left": 315 },
    { "type": "wokwi-lcd1602", "id": "lcd1", "top": 135, "left": 390 },
    { "type": "wokwi-relay-module", "id": "relay1", "top": 255, "left": 345 }
  ]
}`,
    code: `// Template 5: DHT22 + LCD 16x2 I2C + Kipas Relay
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>

DHT dht(2, DHT22);
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  Serial.begin(9600);
  dht.begin(); lcd.init(); lcd.backlight();
  pinMode(8, OUTPUT);
}

void loop() {
  float t = dht.readTemperature(), h = dht.readHumidity();
  bool fanOn = (t >= 30.0);
  digitalWrite(8, fanOn ? HIGH : LOW);
  lcd.setCursor(0, 0); lcd.print("T:"); lcd.print(t, 1); lcd.print("C H:"); lcd.print(h, 0); lcd.print("%");
  lcd.setCursor(0, 1); lcd.print(fanOn ? "Kipas: ON [AUTO]" : "Kipas: OFF[AMAN]");
  delay(1000);
}`,
  },
  {
    id: 'ldr-smart-streetlight',
    title: 'Lampu Jalan Otomatis (LDR + PWM)',
    subtitle: 'Pembagi Tegangan Analog (0–1023) & Peredupan LED PWM',
    level: 'Menengah',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'Analog ADC (10-bit) + PWM',
    estimatedTime: '15 Menit',
    description:
      'Lampu jalan otomatis yang meredup atau menyala terang proporsional terhadap cahaya sekitar menggunakan sensor LDR dan output PWM.',
    learningObjectives: [
      'Memahami pembagi tegangan (Voltage Divider) LDR ke pin A0',
      'Mengonversi pembacaan ADC 0–1023 menjadi PWM 0–255',
    ],
    defaultInputs: { luxLevel: 450 },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P',
        role: 'Pembaca ADC & Penghasil PWM',
        x: 55,
        y: 155,
        pins: [{ pin: 'A0', target: 'Output LDR' }, { pin: 'D9 (PWM)', target: 'Lampu LED' }],
        specs: 'ADC 10-bit (0–1023), PWM 8-bit (0–255).',
        functionSummary: 'Mengatur kecerahan lampu berdasarkan tingkat kegelapan sekitar.',
      },
      {
        id: 'ldr-sensor',
        type: 'ldr',
        name: 'Sensor Cahaya LDR',
        partNumber: 'GL5528 Photoresistor',
        role: 'Sensor Intensitas Cahaya',
        x: 345,
        y: 72,
        pins: [{ pin: 'OUT', target: 'Pin A0 Arduino' }],
        specs: 'Hambatan berubah sesuai intensitas cahaya (lux).',
        functionSummary: 'Mengubah intensitas cahaya menjadi perubahan nilai tegangan analog.',
      },
      {
        id: 'street-led',
        type: 'led',
        color: 'amber',
        name: 'Lampu Jalan LED',
        partNumber: 'LED-WARM-WHITE',
        role: 'Aktuator Penerangan PWM',
        x: 425,
        y: 215,
        pins: [{ pin: 'Anoda (+)', target: 'D9 PWM' }, { pin: 'Katoda (-)', target: 'GND' }],
        specs: 'Dikendalikan via analogWrite(9, pwm).',
        functionSummary: 'Menyala terang saat malam hari dan padam saat siang.',
      },
    ],
    wires: [
      { points: '195,292 195,318 372,318 372,128', color: '#eab308', label: 'A0 → LDR' },
      { points: '171,163 171,140 441,140 441,215', color: '#f97316', label: 'D9 (PWM) → Lampu' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 155, "left": 55 },
    { "type": "wokwi-photoresistor-sensor", "id": "ldr1", "top": 72, "left": 345 },
    { "type": "wokwi-led", "id": "led1", "top": 215, "left": 425, "attrs": { "color": "yellow" } }
  ]
}`,
    code: `// Template 6: Lampu Jalan Otomatis LDR + PWM
const int LDR_PIN = A0, LAMP_PWM = 9;

void setup() {
  Serial.begin(9600);
  pinMode(LAMP_PWM, OUTPUT);
}

void loop() {
  int adc = analogRead(LDR_PIN);
  int brightness = map(constrain(adc, 100, 700), 700, 100, 0, 255);
  analogWrite(LAMP_PWM, brightness);
  delay(300);
}`,
  },
  {
    id: 'esp32-mqtt-smarthome',
    title: 'ESP32 Smart Home + MQTT Cloud',
    subtitle: 'Arsitektur IoT Cloud, Wi-Fi 802.11, JSON Payload & Remote Relay',
    level: 'Lanjutan',
    board: 'esp32',
    boardName: 'ESP32 DevKit V1 (Wi-Fi + BLE)',
    protocol: 'Wi-Fi + MQTT TCP/1883',
    estimatedTime: '30 Menit',
    description:
      'Node IoT modern menggunakan ESP32 dengan Wi-Fi terintegrasi yang mengirim telemetri DHT22 ke broker MQTT dalam format JSON serta menerima perintah saklar Relay jarak jauh.',
    learningObjectives: [
      'Memahami arsitektur Publisher / Broker / Subscriber pada MQTT',
      'Mengontrol perangkat keras jarak jauh melalui cloud payload',
    ],
    defaultInputs: { temperature: 26.8, humidity: 58, cloudRelay: true },
    components: [
      {
        id: 'board-esp32',
        type: 'board',
        name: 'ESP32 DevKit V1',
        partNumber: 'ESP-WROOM-32 (Dual-Core)',
        role: 'Node IoT Wi-Fi & MQTT Client',
        x: 65,
        y: 120,
        pins: [{ pin: 'GPIO 4', target: 'DHT22 DATA' }, { pin: 'GPIO 26', target: 'Smart Relay IN' }],
        specs: 'Wi-Fi + BLE, logika 3.3V, 12-bit ADC.',
        functionSummary: 'Menghubungkan sensor & aktuator ke internet melalui broker MQTT.',
      },
      {
        id: 'dht22-esp',
        type: 'dht22',
        name: 'Sensor DHT22 (3.3V)',
        partNumber: 'AM2302',
        role: 'Sumber Data Telemetri',
        x: 360,
        y: 65,
        pins: [{ pin: 'DATA', target: 'GPIO 4 ESP32' }],
        specs: 'Suplai 3.3V.',
        functionSummary: 'Mengukur suhu & kelembaban ruangan untuk dikirim ke cloud.',
      },
      {
        id: 'smart-relay',
        type: 'relay',
        name: 'Smart Relay Channel',
        partNumber: 'Relay 3.3V',
        role: 'Aktuator Remote Cloud',
        x: 350,
        y: 220,
        pins: [{ pin: 'IN', target: 'GPIO 26 ESP32' }],
        specs: 'Kendali dua arah via topik actuators/home/relay.',
        functionSummary: 'Menyalakan atau mematikan perangkat berdasarkan perintah MQTT.',
      },
    ],
    wires: [
      { points: '235,165 315,165 315,105 360,105', color: '#06b6d4', label: 'GPIO 4 → DHT22' },
      { points: '235,235 310,235 310,248 350,248', color: '#a855f7', label: 'GPIO 26 → Relay' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp32", "top": 120, "left": 65 },
    { "type": "wokwi-dht22", "id": "dht1", "top": 65, "left": 360 },
    { "type": "wokwi-relay-module", "id": "relay1", "top": 220, "left": 350 }
  ]
}`,
    code: `// Template 7: ESP32 Smart Home IoT + MQTT Telemetry
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>

DHT dht(4, DHT22);
WiFiClient espClient;
PubSubClient mqtt(espClient);

void setup() {
  Serial.begin(115200);
  pinMode(26, OUTPUT);
  dht.begin();
  WiFi.begin("Permata-WiFi", "********");
  mqtt.setServer("broker.permata-iot.local", 1883);
}

void loop() {
  mqtt.loop();
  float t = dht.readTemperature(), h = dht.readHumidity();
  String json = "{\\"device\\":\\"esp32-permata-01\\",\\"temp\\":" + String(t, 1) + "}";
  mqtt.publish("sensors/home/telemetry", json.c_str());
  delay(2000);
}`,
  },
];
