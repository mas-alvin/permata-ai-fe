/**
 * Pustaka Template Pembelajaran Arduino & IoT — Permata AI IoT Studio.
 * Mencakup arsitektur dasar GPIO, PWM, State Machine, Sensor Ultrasonik,
 * Bus I2C, ADC Voltage Divider, hingga ESP32 Wi-Fi & MQTT Cloud Telemetry.
 */

export const IOT_TEMPLATES = [
  {
    id: 'led-button-control',
    title: 'LED Blink & Kontrol Push Button',
    subtitle: 'Dasar Digital I/O, Resistor Pembatas Arus, dan INPUT_PULLUP',
    level: 'Pemula',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'Digital GPIO (5V)',
    estimatedTime: '10 Menit',
    description:
      'Pelajari cara kerja pin digital OUTPUT untuk menyalakan LED melalui resistor 220Ω serta membaca input tombol (Push Button) dengan resistor internal INPUT_PULLUP untuk menghindari sinyal mengambang (floating).',
    learningObjectives: [
      'Memahami fungsi pinMode(OUTPUT) dan pinMode(INPUT_PULLUP)',
      'Menghitung peran resistor 220Ω agar LED tidak terbakar (Hukum Ohm)',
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
        role: 'Mikrokontroler Utama (Otak Rangkaian)',
        x: 70,
        y: 80,
        pins: [
          { pin: 'D13', target: 'Anoda LED Merah via Resistor R1 (220Ω)' },
          { pin: 'D2', target: 'Kaki 1 Push Button (Mode INPUT_PULLUP)' },
          { pin: 'GND', target: 'Katoda LED & Kaki 2 Push Button' },
        ],
        specs: 'Tegangan operasi 5V, 14 Digital I/O (6 PWM), 6 Analog Input (10-bit ADC), Flash 32KB.',
        functionSummary:
          'Mengeksekusi program C++ di dalam loop(), membaca logika HIGH/LOW dari pin D2, dan mengirim tegangan 5V ke pin D13 untuk menyalakan LED.',
      },
      {
        id: 'resistor-r1',
        type: 'resistor',
        name: 'Resistor 220Ω (R1)',
        partNumber: 'Carbon Film 220 Ohm 1/4W',
        role: 'Pembatas Arus LED (Current Limiter)',
        x: 340,
        y: 115,
        pins: [
          { pin: 'Terminal A', target: 'Pin Digital D13 Arduino' },
          { pin: 'Terminal B', target: 'Anoda (+) LED Merah' },
        ],
        specs: 'Resistansi 220Ω ±5%, Daya maks 0.25W. Arus LED ≈ (5V - 2V) / 220Ω ≈ 13.6 mA.',
        functionSummary:
          'Membatasi arus listrik dari pin D13 agar tidak melebihi batas aman LED (~20 mA) dan pin mikrokontroler (~40 mA).',
      },
      {
        id: 'led-red',
        type: 'led',
        color: 'red',
        name: 'LED Merah 5mm',
        partNumber: 'LED-5MM-RED (Vf = 2.0V)',
        role: 'Aktuator Indikator Visual',
        x: 470,
        y: 100,
        pins: [
          { pin: 'Anoda (+)', target: 'Resistor R1 (dari D13)' },
          { pin: 'Katoda (-)', target: 'GND Arduino' },
        ],
        specs: 'Forward Voltage 1.8–2.2V, Forward Current tipikal 15–20mA.',
        functionSummary:
          'Mengubah energi listrik menjadi cahaya merah ketika pin D13 bernilai HIGH (5V) dan katoda terhubung ke GND (0V).',
      },
      {
        id: 'push-button',
        type: 'button',
        name: 'Tactile Push Button',
        partNumber: 'SW-PUSH-6x6mm',
        role: 'Input Pengguna (Saklar Sesaat)',
        x: 380,
        y: 235,
        pins: [
          { pin: 'Pin A', target: 'Pin Digital D2 (INPUT_PULLUP)' },
          { pin: 'Pin B', target: 'GND Arduino' },
        ],
        specs: 'Normally Open (NO). Saat ditekan menghubungkan D2 ke GND (logika LOW).',
        functionSummary:
          'Memberikan sinyal input digital ke Arduino. Dengan INPUT_PULLUP, kondisi tidak ditekan terbaca HIGH dan saat ditekan terbaca LOW.',
      },
    ],
    wires: [
      { from: { x: 255, y: 122 }, to: { x: 340, y: 128 }, color: '#ef4444', label: 'D13 → R1' },
      { from: { x: 410, y: 128 }, to: { x: 475, y: 128 }, color: '#f97316', label: 'R1 → LED+' },
      { from: { x: 495, y: 155 }, to: { x: 255, y: 162 }, color: '#334155', label: 'LED- → GND' },
      { from: { x: 255, y: 245 }, to: { x: 380, y: 255 }, color: '#3b82f6', label: 'D2 → BTN' },
      { from: { x: 430, y: 255 }, to: { x: 255, y: 162 }, color: '#334155', label: 'BTN → GND' },
    ],
    code: `// Template 1: LED Blink & Kontrol Push Button (Arduino Uno)
const int PIN_LED = 13;     // LED terhubung ke D13 via resistor 220 Ohm
const int PIN_BUTTON = 2;   // Tombol terhubung ke D2 dan GND

bool ledState = false;
bool lastButtonState = HIGH;
unsigned long lastDebounceTime = 0;
const unsigned long debounceDelay = 50;

void setup() {
  Serial.begin(9600);
  pinMode(PIN_LED, OUTPUT);
  // INPUT_PULLUP mengaktifkan resistor internal 20k-50k Ohm ke 5V
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  Serial.println("Sistem Siap: Tekan tombol atau aktifkan Auto Blink.");
}

void loop() {
  int reading = digitalRead(PIN_BUTTON);

  // Deteksi perubahan tombol (LOW = ditekan)
  if (reading != lastButtonState) {
    lastDebounceTime = millis();
  }

  if ((millis() - lastDebounceTime) > debounceDelay) {
    if (reading == LOW) {
      ledState = !ledState;
      digitalWrite(PIN_LED, ledState ? HIGH : LOW);
      Serial.print("Tombol ditekan -> LED: ");
      Serial.println(ledState ? "ON" : "OFF");
      delay(200);
    }
  }

  lastButtonState = reading;
}`,
  },
  {
    id: 'traffic-light',
    title: 'Sistem Lampu Lalu Lintas Pintar',
    subtitle: 'State Machine, Multi-LED Output & Tombol Penyeberangan',
    level: 'Pemula',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'Multi-GPIO State Machine',
    estimatedTime: '15 Menit',
    description:
      'Simulasi persimpangan lalu lintas lengkap dengan 3 LED (Merah, Kuning, Hijau) dan tombol prioritas pejalan kaki. Menunjukkan bagaimana Finite State Machine (FSM) mengatur urutan fase secara aman tanpa konflik.',
    learningObjectives: [
      'Merancang Finite State Machine (Hijau → Kuning → Merah)',
      'Mengatur timing non-blocking menggunakan millis()',
      'Menangani interupsi/permintaan tombol penyeberangan pejalan kaki',
    ],
    defaultInputs: {
      pedestrianRequest: false,
    },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P',
        role: 'Pengontrol Fase Lampu Lalu Lintas',
        x: 65,
        y: 80,
        pins: [
          { pin: 'D13', target: 'LED Merah (Berhenti)' },
          { pin: 'D12', target: 'LED Kuning (Hati-hati)' },
          { pin: 'D11', target: 'LED Hijau (Jalan)' },
          { pin: 'D2', target: 'Tombol Penyeberangan' },
        ],
        specs: 'Tegangan logika 5V, kontrol sekuensial berbasis state.',
        functionSummary:
          'Mengelola durasi tiap fase lampu lalu lintas dan langsung merespons ketika pejalan kaki menekan tombol penyeberangan.',
      },
      {
        id: 'led-red',
        type: 'led',
        color: 'red',
        name: 'LED Merah (Stop)',
        partNumber: 'LED-5MM-RED',
        role: 'Indikator Berhenti (Pin D13)',
        x: 420,
        y: 75,
        pins: [
          { pin: 'Anoda (+)', target: 'D13 via Resistor 220Ω' },
          { pin: 'Katoda (-)', target: 'GND' },
        ],
        specs: 'Aktif selama fase MERAH (kendaraan wajib berhenti).',
        functionSummary: 'Menandakan arus kendaraan harus berhenti total agar jalur penyeberangan aman.',
      },
      {
        id: 'led-yellow',
        type: 'led',
        color: 'amber',
        name: 'LED Kuning (Siap/Transisi)',
        partNumber: 'LED-5MM-YELLOW',
        role: 'Indikator Transisi (Pin D12)',
        x: 420,
        y: 145,
        pins: [
          { pin: 'Anoda (+)', target: 'D12 via Resistor 220Ω' },
          { pin: 'Katoda (-)', target: 'GND' },
        ],
        specs: 'Aktif 2 detik sebelum berpindah ke fase Merah.',
        functionSummary: 'Memberikan waktu pengereman aman bagi pengendara sebelum lampu berubah menjadi merah.',
      },
      {
        id: 'led-green',
        type: 'led',
        color: 'green',
        name: 'LED Hijau (Jalan)',
        partNumber: 'LED-5MM-GREEN',
        role: 'Indikator Jalan (Pin D11)',
        x: 420,
        y: 215,
        pins: [
          { pin: 'Anoda (+)', target: 'D11 via Resistor 220Ω' },
          { pin: 'Katoda (-)', target: 'GND' },
        ],
        specs: 'Aktif default saat jalur kendaraan lancar.',
        functionSummary: 'Menandakan kendaraan diperbolehkan melaju.',
      },
      {
        id: 'ped-button',
        type: 'button',
        name: 'Tombol Pejalan Kaki',
        partNumber: 'SW-PEDESTRIAN',
        role: 'Pemicu Prioritas Penyeberangan (D2)',
        x: 315,
        y: 260,
        pins: [
          { pin: 'Pin A', target: 'D2 (INPUT_PULLUP)' },
          { pin: 'Pin B', target: 'GND' },
        ],
        specs: 'Mempersingkat fase Hijau dan memicu transisi ke Kuning → Merah.',
        functionSummary: 'Memungkinkan pejalan kaki meminta lampu hijau segera beralih ke merah secara aman.',
      },
    ],
    wires: [
      { from: { x: 250, y: 118 }, to: { x: 420, y: 95 }, color: '#ef4444', label: 'D13 → Merah' },
      { from: { x: 250, y: 142 }, to: { x: 420, y: 165 }, color: '#eab308', label: 'D12 → Kuning' },
      { from: { x: 250, y: 166 }, to: { x: 420, y: 235 }, color: '#22c55e', label: 'D11 → Hijau' },
      { from: { x: 250, y: 245 }, to: { x: 315, y: 278 }, color: '#3b82f6', label: 'D2 → Tombol' },
    ],
    code: `// Template 2: Lampu Lalu Lintas Pintar + Tombol Penyeberangan
const int LED_RED    = 13;
const int LED_YELLOW = 12;
const int LED_GREEN  = 11;
const int BTN_CROSS  = 2;

enum TrafficState { GREEN, YELLOW, RED };
TrafficState state = GREEN;
unsigned long stateStart = 0;
bool crossRequested = false;

void setLights(bool r, bool y, bool g) {
  digitalWrite(LED_RED, r ? HIGH : LOW);
  digitalWrite(LED_YELLOW, y ? HIGH : LOW);
  digitalWrite(LED_GREEN, g ? HIGH : LOW);
}

void setup() {
  Serial.begin(9600);
  pinMode(LED_RED, OUTPUT);
  pinMode(LED_YELLOW, OUTPUT);
  pinMode(LED_GREEN, OUTPUT);
  pinMode(BTN_CROSS, INPUT_PULLUP);
  setLights(false, false, true);
  stateStart = millis();
  Serial.println("Traffic Light Aktif: FASE HIJAU");
}

void loop() {
  if (digitalRead(BTN_CROSS) == LOW && state == GREEN) {
    crossRequested = true;
    Serial.println("Permintaan Penyeberangan Diterima!");
  }

  unsigned long elapsed = millis() - stateStart;
  if (state == GREEN && (elapsed >= 5000 || (crossRequested && elapsed >= 1500))) {
    state = YELLOW;
    crossRequested = false;
    stateStart = millis();
    setLights(false, true, false);
    Serial.println("FASE KUNING (Transisi 2s)");
  } else if (state == YELLOW && elapsed >= 2000) {
    state = RED;
    stateStart = millis();
    setLights(true, false, false);
    Serial.println("FASE MERAH (Pejalan Kaki Menyeberang 5s)");
  } else if (state == RED && elapsed >= 5000) {
    state = GREEN;
    stateStart = millis();
    setLights(false, false, true);
    Serial.println("FASE HIJAU (Kendaraan Jalan)");
  }
}`,
  },
  {
    id: 'ultrasonic-servo-gate',
    title: 'Palang Pintu Otomatis (HC-SR04 + Servo SG90)',
    subtitle: 'Sensor Ultrasonik Time-of-Flight, PWM Servo & Buzzer Alert',
    level: 'Menengah',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'Ultrasonic Pulse + 50Hz PWM',
    estimatedTime: '20 Menit',
    description:
      'Sistem palang parkir otomatis berbasis jarak. Sensor ultrasonik HC-SR04 memancarkan gelombang 40kHz dan mengukur pantulannya, lalu menggerakkan motor Servo SG90 ke 90° saat kendaraan berada di bawah 30 cm.',
    learningObjectives: [
      'Menghitung jarak dari waktu pantul gelombang suara (340 m/s)',
      'Mengendalikan sudut motor servo menggunakan sinyal PWM library <Servo.h>',
      'Mengintegrasikan indikator visual LED dan audio Buzzer piezo',
    ],
    defaultInputs: {
      distanceCm: 65,
    },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P',
        role: 'Pemroses Sinyal Ultrasonik & PWM Servo',
        x: 55,
        y: 80,
        pins: [
          { pin: 'D9 (PWM)', target: 'Signal Kabel Oranye Servo SG90' },
          { pin: 'D7', target: 'TRIG Pin HC-SR04' },
          { pin: 'D6', target: 'ECHO Pin HC-SR04' },
          { pin: 'D4', target: 'Positive (+) Active Buzzer' },
          { pin: 'D13', target: 'LED Indikator Terbuka' },
        ],
        specs: 'Mengukur durasi pulsa ECHO dalam mikrodetik via pulseIn().',
        functionSummary:
          'Memicu pulsa ultrasonik 10µs, menghitung jarak dalam cm, dan memerintahkan Servo membuka palang jika objek < 30 cm.',
      },
      {
        id: 'hc-sr04',
        type: 'ultrasonic',
        name: 'Sensor Ultrasonik HC-SR04',
        partNumber: 'HC-SR04 (2cm - 400cm)',
        role: 'Sensor Jarak Non-Kontak',
        x: 335,
        y: 65,
        pins: [
          { pin: 'VCC', target: '5V Arduino' },
          { pin: 'TRIG', target: 'Pin D7 Arduino' },
          { pin: 'ECHO', target: 'Pin D6 Arduino' },
          { pin: 'GND', target: 'GND Arduino' },
        ],
        specs: 'Frekuensi 40kHz, Sudut deteksi 15°, Akurasi ±3mm, Jangkauan 2–400cm.',
        functionSummary:
          'Mengirim 8 siklus gelombang suara ultrasonik melalui transmitter (T) dan menangkap pantulannya pada receiver (R) untuk mengukur jarak kendaraan.',
      },
      {
        id: 'servo-sg90',
        type: 'servo',
        name: 'Micro Servo SG90',
        partNumber: 'TowerPro SG90 (0° - 180°)',
        role: 'Aktuator Lengan Palang Parkir',
        x: 455,
        y: 195,
        pins: [
          { pin: 'Signal (Oranye)', target: 'Pin D9 PWM' },
          { pin: 'VCC (Merah)', target: '5V Arduino' },
          { pin: 'GND (Coklat)', target: 'GND Arduino' },
        ],
        specs: 'PWM 50Hz (lebar pulsa 1ms=0°, 1.5ms=90°, 2ms=180°), Torsi 1.8 kg·cm.',
        functionSummary:
          'Memutar lengan palang pintu secara presisi ke sudut 90° (terbuka) saat kendaraan terdeteksi dan kembali ke 0° (tertutup) saat jalur kosong.',
      },
      {
        id: 'buzzer-alert',
        type: 'buzzer',
        name: 'Piezo Buzzer 5V',
        partNumber: 'Passive/Active Buzzer',
        role: 'Indikator Suara Palang Terbuka',
        x: 315,
        y: 235,
        pins: [
          { pin: 'Positif (+)', target: 'Pin D4 Arduino' },
          { pin: 'Negatif (-)', target: 'GND Arduino' },
        ],
        specs: 'Tegangan 3.5–5.5V, output suara 85 dB @ 10cm.',
        functionSummary:
          'Memberikan bunyi peringatan singkat saat palang terbuka agar pengendara mengetahui gerbang sedang naik.',
      },
    ],
    wires: [
      { from: { x: 240, y: 138 }, to: { x: 345, y: 120 }, color: '#06b6d4', label: 'D7 → TRIG' },
      { from: { x: 240, y: 158 }, to: { x: 375, y: 120 }, color: '#8b5cf6', label: 'D6 → ECHO' },
      { from: { x: 240, y: 185 }, to: { x: 460, y: 230 }, color: '#f97316', label: 'D9 (PWM) → Servo' },
      { from: { x: 240, y: 225 }, to: { x: 330, y: 255 }, color: '#ec4899', label: 'D4 → Buzzer' },
    ],
    code: `// Template 3: Palang Pintu Otomatis (HC-SR04 + Servo SG90 + Buzzer)
#include <Servo.h>

const int TRIG_PIN = 7;
const int ECHO_PIN = 6;
const int SERVO_PIN = 9;
const int BUZZER_PIN = 4;
const int LED_PIN = 13;

Servo gateServo;
bool gateOpen = false;

float measureDistanceCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  return (duration * 0.0343) / 2.0; // Kecepatan suara ~343 m/s
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  gateServo.attach(SERVO_PIN);
  gateServo.write(0); // Posisi awal tertutup
  Serial.println("Sistem Palang Pintu Siap.");
}

void loop() {
  float distance = measureDistanceCm();
  Serial.print("Jarak: ");
  Serial.print(distance);
  Serial.println(" cm");

  if (distance > 0 && distance < 30.0) {
    if (!gateOpen) {
      gateOpen = true;
      gateServo.write(90);
      digitalWrite(LED_PIN, HIGH);
      tone(BUZZER_PIN, 1200, 150);
      Serial.println(">> Kendaraan Terdeteksi: PALANG TERBUKA (90 deg)");
    }
  } else if (gateOpen) {
    gateOpen = false;
    gateServo.write(0);
    digitalWrite(LED_PIN, LOW);
    Serial.println(">> Jalur Kosong: PALANG TERTUTUP (0 deg)");
  }
  delay(200);
}`,
  },
  {
    id: 'smart-climate-lcd',
    title: 'Monitoring Suhu DHT22 + LCD I2C + Kipas Relay',
    subtitle: 'Protokol I2C (SDA/SCL), Sensor DHT22 & Isolasi Relay 5V',
    level: 'Menengah',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'I2C Bus (0x27) + Single-Wire',
    estimatedTime: '25 Menit',
    description:
      'Sistem kendali iklim ruangan otomatis. Sensor DHT22 membaca suhu & kelembaban, menampilkannya pada layar LCD 16x2 melalui protokol I2C (hanya 2 kabel data: SDA & SCL), lalu menyalakan kipas via modul Relay 5V jika suhu melewati 30°C.',
    learningObjectives: [
      'Memahami komunikasi 2-kabel I2C (SDA/SCL) dengan alamat 0x27',
      'Membaca data digital suhu & kelembaban dari sensor DHT22',
      'Mengontrol beban berdaya lebih besar menggunakan modul Relay optocoupler',
    ],
    defaultInputs: {
      temperature: 27.5,
      humidity: 62,
    },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P',
        role: 'Controller Iklim & I2C Master',
        x: 50,
        y: 85,
        pins: [
          { pin: 'A4 (SDA) & A5 (SCL)', target: 'Bus I2C LCD 16x2' },
          { pin: 'D2', target: 'DATA Pin Sensor DHT22' },
          { pin: 'D8', target: 'IN Pin Modul Relay 5V' },
        ],
        specs: 'Menjadi I2C Master pada frekuensi clock 100kHz.',
        functionSummary:
          'Membaca suhu/kelembaban dari DHT22, memformat teks untuk LCD I2C, dan mengaktifkan Relay kipas saat suhu di atas ambang batas.',
      },
      {
        id: 'dht22-sensor',
        type: 'dht22',
        name: 'Sensor Suhu & Kelembaban DHT22',
        partNumber: 'AM2302 / DHT22',
        role: 'Sensor Lingkungan Presisi',
        x: 310,
        y: 65,
        pins: [
          { pin: 'VCC', target: '5V Arduino' },
          { pin: 'DATA', target: 'Pin D2 (+ pull-up 10kΩ)' },
          { pin: 'GND', target: 'GND Arduino' },
        ],
        specs: 'Suhu -40°C s.d. +80°C (±0.5°C), Kelembaban 0–100% RH (±2%).',
        functionSummary:
          'Mengukur suhu dan kelembaban udara secara digital melalui protokol single-wire.',
      },
      {
        id: 'lcd-1602',
        type: 'lcd1602',
        name: 'LCD 16x2 Modul I2C',
        partNumber: 'HD44780 + PCF8574 (0x27)',
        role: 'Layar Informasi 2 Baris × 16 Karakter',
        x: 365,
        y: 160,
        pins: [
          { pin: 'SDA', target: 'Pin A4 Arduino' },
          { pin: 'SCL', target: 'Pin A5 Arduino' },
          { pin: 'VCC / GND', target: '5V / GND' },
        ],
        specs: 'Antarmuka I2C alamat 0x27 (hemat pin dari 12 kabel menjadi 2 kabel data).',
        functionSummary:
          'Menampilkan pembacaan suhu, kelembaban, serta status kipas secara real-time tanpa perlu komputer.',
      },
      {
        id: 'relay-fan',
        type: 'relay',
        name: 'Modul Relay 5V + Kipas Pendingin',
        partNumber: 'SRD-05VDC-SL-C (1-Channel)',
        role: 'Saklar Elektromekanik Beban Tinggi',
        x: 300,
        y: 255,
        pins: [
          { pin: 'IN', target: 'Pin D8 Arduino' },
          { pin: 'COM / NO', target: 'Terhubung ke Motor Kipas DC/AC' },
        ],
        specs: 'Isolasi optocoupler, kapasitas kontak hingga 10A 250VAC / 30VDC.',
        functionSummary:
          'Memisahkan rangkaian kontrol 5V Arduino yang sensitif dari daya motor kipas, serta menyalakan kipas otomatis saat suhu ≥ 30°C.',
      },
    ],
    wires: [
      { from: { x: 235, y: 120 }, to: { x: 310, y: 105 }, color: '#eab308', label: 'D2 → DHT22' },
      { from: { x: 235, y: 245 }, to: { x: 365, y: 200 }, color: '#22c55e', label: 'A4/A5 (I2C) → LCD' },
      { from: { x: 235, y: 160 }, to: { x: 300, y: 270 }, color: '#ef4444', label: 'D8 → Relay IN' },
    ],
    code: `// Template 4: Monitoring Suhu DHT22 + LCD 16x2 I2C + Kipas Relay
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>

#define DHTPIN 2
#define DHTTYPE DHT22
#define RELAY_PIN 8
#define TEMP_THRESHOLD 30.0

DHT dht(DHTPIN, DHTTYPE);
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  Serial.begin(9600);
  dht.begin();
  lcd.init();
  lcd.backlight();
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();

  bool fanOn = (t >= TEMP_THRESHOLD);
  digitalWrite(RELAY_PIN, fanOn ? HIGH : LOW);

  lcd.setCursor(0, 0);
  lcd.print("T:"); lcd.print(t, 1); lcd.print("C H:"); lcd.print(h, 0); lcd.print("% ");

  lcd.setCursor(0, 1);
  lcd.print(fanOn ? "Kipas: ON [AUTO]" : "Kipas: OFF [AMAN]");

  Serial.print("Suhu: "); Serial.print(t);
  Serial.print(" C | Kelembaban: "); Serial.print(h);
  Serial.println(fanOn ? "% | Kipas: ON" : "% | Kipas: OFF");
  delay(1000);
}`,
  },
  {
    id: 'ldr-smart-streetlight',
    title: 'Lampu Jalan Otomatis (LDR + ADC + PWM)',
    subtitle: 'Pembagi Tegangan Analog (0-1023) & Peredupan LED PWM',
    level: 'Menengah',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'Analog ADC (10-bit) + PWM',
    estimatedTime: '15 Menit',
    description:
      'Lampu jalan pintar yang menyesuaikan kecerahannya secara otomatis berdasarkan intensitas cahaya sekitar. Menggunakan sensor LDR pada rangkaian pembagi tegangan (Voltage Divider) ke pin Analog A0 dan output PWM pada D9.',
    learningObjectives: [
      'Memahami prinsip Voltage Divider antara LDR dan resistor tetap 10kΩ',
      'Mengonversi nilai ADC 10-bit (0–1023) menjadi tegangan (0–5V) dan PWM (0–255)',
      'Menghemat energi listrik dengan PWM adaptive dimming',
    ],
    defaultInputs: {
      luxLevel: 450,
    },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P',
        role: 'Pembaca ADC & Penghasil PWM',
        x: 60,
        y: 80,
        pins: [
          { pin: 'A0', target: 'Titik tengah Voltage Divider LDR + 10kΩ' },
          { pin: 'D9 (PWM)', target: 'Lampu Jalan LED via Resistor 220Ω' },
        ],
        specs: 'ADC internal 10-bit menghasilkan rentang nilai 0 sampai 1023.',
        functionSummary:
          'Membaca tegangan analog dari LDR, memetakan tingkat kegelapan, dan menyalakan lampu LED secara bertahap.',
      },
      {
        id: 'ldr-sensor',
        type: 'ldr',
        name: 'Sensor Cahaya LDR (Photoresistor)',
        partNumber: 'GL5528 LDR',
        role: 'Sensor Intensitas Cahaya',
        x: 345,
        y: 85,
        pins: [
          { pin: 'Kaki 1', target: '5V Arduino' },
          { pin: 'Kaki 2', target: 'Pin A0 & Resistor Pull-down 10kΩ ke GND' },
        ],
        specs: 'Resistansi ~10kΩ saat terang dan >1MΩ saat gelap total.',
        functionSummary:
          'Nilai hambatannya berubah sesuai cahaya yang diterima; semakin gelap lingkungan, semakin berubah tegangan pada pin A0.',
      },
      {
        id: 'street-led',
        type: 'led',
        color: 'amber',
        name: 'Lampu Jalan LED High-Brightness',
        partNumber: 'LED-WARM-WHITE',
        role: 'Aktuator Penerangan PWM (D9)',
        x: 420,
        y: 215,
        pins: [
          { pin: 'Anoda (+)', target: 'Pin D9 PWM via 220Ω' },
          { pin: 'Katoda (-)', target: 'GND' },
        ],
        specs: 'Dikendalikan menggunakan analogWrite(D9, 0..255) pada 490 Hz.',
        functionSummary:
          'Menyala redup saat senja dan terang maksimal 100% saat malam hari.',
      },
    ],
    wires: [
      { from: { x: 245, y: 210 }, to: { x: 350, y: 120 }, color: '#eab308', label: 'A0 → LDR Divider' },
      { from: { x: 245, y: 145 }, to: { x: 420, y: 230 }, color: '#f97316', label: 'D9 (PWM) → Lampu' },
    ],
    code: `// Template 5: Lampu Jalan Otomatis Berbasis LDR & PWM
const int LDR_PIN = A0;
const int LAMP_PWM_PIN = 9;

void setup() {
  Serial.begin(9600);
  pinMode(LAMP_PWM_PIN, OUTPUT);
  Serial.println("Smart Streetlight Aktif.");
}

void loop() {
  int adcValue = analogRead(LDR_PIN); // 0 (gelap) .. 1023 (terang)
  float voltage = adcValue * (5.0 / 1023.0);

  // Semakin gelap (ADC rendah), semakin besar nilai PWM lampu (0..255)
  int brightness = map(constrain(adcValue, 100, 700), 700, 100, 0, 255);
  analogWrite(LAMP_PWM_PIN, brightness);

  Serial.print("ADC: "); Serial.print(adcValue);
  Serial.print(" ("); Serial.print(voltage, 2); Serial.print("V)");
  Serial.print(" -> PWM Lampu: ");
  Serial.print((brightness * 100) / 255);
  Serial.println("%");
  delay(300);
}`,
  },
  {
    id: 'esp32-mqtt-smarthome',
    title: 'ESP32 Smart Home IoT + MQTT Telemetry',
    subtitle: 'Arsitektur IoT Cloud, Wi-Fi, JSON Payload & Remote Control',
    level: 'Lanjutan',
    board: 'esp32',
    boardName: 'ESP32 DevKit V1 (Wi-Fi + BLE)',
    protocol: 'Wi-Fi 802.11 + MQTT TCP/1883',
    estimatedTime: '30 Menit',
    description:
      'Arsitektur IoT modern menggunakan mikrokontroler ESP32 yang terhubung ke jaringan Wi-Fi dan berkomunikasi dengan Cloud Broker via protokol MQTT Publish/Subscribe untuk mengirim telemetri sensor secara real-time sekaligus menerima perintah kendali jarak jauh.',
    learningObjectives: [
      'Memahami arsitektur Publisher / Broker / Subscriber pada protokol MQTT',
      'Menyusun payload JSON telemetri IoT menggunakan <ArduinoJson.h>',
      'Mengendalikan aktuator secara dua arah (Remote Command + Sensor Feedback)',
    ],
    defaultInputs: {
      temperature: 26.8,
      humidity: 58,
      cloudRelay: true,
    },
    components: [
      {
        id: 'board-esp32',
        type: 'board',
        name: 'ESP32 DevKit V1',
        partNumber: 'ESP-WROOM-32 (Dual-Core 240MHz)',
        role: 'Node IoT Wi-Fi & MQTT Client',
        x: 55,
        y: 80,
        pins: [
          { pin: 'GPIO 4', target: 'DATA Sensor DHT22' },
          { pin: 'GPIO 26', target: 'IN Modul Relay Smart Plug' },
          { pin: 'GPIO 2 (LED)', target: 'Indikator Koneksi Wi-Fi / MQTT' },
        ],
        specs: 'Logika 3.3V, Wi-Fi 802.11 b/g/n, Bluetooth 4.2/BLE, 12-bit ADC (0–4095).',
        functionSummary:
          'Menghubungkan perangkat keras ke internet lewat Wi-Fi, mengirim data JSON ke broker MQTT setiap 2 detik, dan mengeksekusi perintah subscribe.',
      },
      {
        id: 'dht22-esp',
        type: 'dht22',
        name: 'Sensor DHT22 (3.3V)',
        partNumber: 'AM2302 Digital Sensor',
        role: 'Sumber Data Telemetri Ruangan',
        x: 345,
        y: 75,
        pins: [
          { pin: 'VCC', target: '3V3 ESP32' },
          { pin: 'DATA', target: 'GPIO 4' },
          { pin: 'GND', target: 'GND ESP32' },
        ],
        specs: 'Kompatibel penuh dengan level tegangan 3.3V ESP32.',
        functionSummary: 'Menyediakan data suhu dan kelembaban yang dipublikasikan ke topik MQTT.',
      },
      {
        id: 'smart-relay',
        type: 'relay',
        name: 'Smart Relay Channel (GPIO 26)',
        partNumber: 'Relay 3.3V Opto-Isolated',
        role: 'Aktuator Remote Cloud Control',
        x: 345,
        y: 215,
        pins: [
          { pin: 'IN', target: 'GPIO 26 ESP32' },
          { pin: 'VCC / GND', target: 'VIN (5V) / GND' },
        ],
        specs: 'Dapat dinyalakan/dimatikan jarak jauh melalui topik MQTT actuators/home/relay.',
        functionSummary: 'Mengubah status saklar perangkat rumah berdasarkan payload JSON yang dikirim dari dashboard cloud.',
      },
    ],
    wires: [
      { from: { x: 245, y: 120 }, to: { x: 345, y: 110 }, color: '#06b6d4', label: 'GPIO 4 → DHT22' },
      { from: { x: 245, y: 205 }, to: { x: 345, y: 240 }, color: '#a855f7', label: 'GPIO 26 → Relay' },
    ],
    code: `// Template 6: ESP32 Smart Home IoT + MQTT Telemetry
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>

const char* SSID = "Permata-WiFi";
const char* MQTT_BROKER = "broker.permata-iot.local";
const int MQTT_PORT = 1883;

#define DHTPIN 4
#define RELAY_PIN 26

DHT dht(DHTPIN, DHT22);
WiFiClient espClient;
PubSubClient mqtt(espClient);
bool relayState = true;

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  String cmd = "";
  for (unsigned int i = 0; i < length; i++) cmd += (char)payload[i];
  if (String(topic) == "actuators/home/relay") {
    relayState = (cmd == "ON");
    digitalWrite(RELAY_PIN, relayState ? HIGH : LOW);
    Serial.println("MQTT Command diterima -> Relay: " + cmd);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  dht.begin();
  WiFi.begin(SSID, "********");
  mqtt.setServer(MQTT_BROKER, MQTT_PORT);
  mqtt.setCallback(mqttCallback);
}

void loop() {
  if (!mqtt.connected()) {
    mqtt.connect("esp32-permata-01");
    mqtt.subscribe("actuators/home/relay");
  }
  mqtt.loop();

  float temp = dht.readTemperature();
  float hum  = dht.readHumidity();

  String json = "{\\"device\\":\\"esp32-permata-01\\",\\"temp\\":" + String(temp, 1)
              + ",\\"hum\\":" + String(hum, 0)
              + ",\\"relay\\":\\"" + String(relayState ? "ON" : "OFF") + "\\"}";
  mqtt.publish("sensors/home/telemetry", json.c_str());
  delay(2000);
}`,
  },
];
