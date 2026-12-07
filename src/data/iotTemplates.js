/**
 * Pustaka Template Pembelajaran Arduino & IoT — Permata AI IoT Studio (Wokwi-Style).
 * Koordinat pin Arduino Uno R3 (240x172 @ x:50, y:150) & ESP32 disesuaikan presisi dengan socket header.
 */

export const UNO_PIN_ANCHORS = [
  // Top Digital & I2C header (local y = 9)
  { id: 'SCL', label: 'SCL', dx: 68, dy: 9 },
  { id: 'SDA', label: 'SDA', dx: 76, dy: 9 },
  { id: 'AREF', label: 'AREF', dx: 84, dy: 9 },
  { id: 'GND.1', label: 'GND (Top)', dx: 92, dy: 9 },
  { id: 'D13', label: 'D13', dx: 100, dy: 9 },
  { id: 'D12', label: 'D12', dx: 108, dy: 9 },
  { id: 'D11', label: '~D11', dx: 116, dy: 9 },
  { id: 'D10', label: '~D10', dx: 124, dy: 9 },
  { id: 'D9', label: '~D9', dx: 132, dy: 9 },
  { id: 'D8', label: 'D8', dx: 140, dy: 9 },
  { id: 'D7', label: 'D7', dx: 156, dy: 9 },
  { id: 'D6', label: '~D6', dx: 164, dy: 9 },
  { id: 'D5', label: '~D5', dx: 172, dy: 9 },
  { id: 'D4', label: 'D4', dx: 180, dy: 9 },
  { id: 'D3', label: '~D3', dx: 188, dy: 9 },
  { id: 'D2', label: 'D2', dx: 196, dy: 9 },
  { id: 'D1', label: 'TX1', dx: 204, dy: 9 },
  { id: 'D0', label: 'RX0', dx: 212, dy: 9 },
  // Bottom Power & Analog header (local y = 163)
  { id: 'IOREF', label: 'IOREF', dx: 100, dy: 163 },
  { id: 'RESET', label: 'RESET', dx: 108, dy: 163 },
  { id: '3.3V', label: '3.3V', dx: 116, dy: 163 },
  { id: '5V', label: '5V', dx: 124, dy: 163 },
  { id: 'GND.2', label: 'GND', dx: 132, dy: 163 },
  { id: 'GND.3', label: 'GND', dx: 140, dy: 163 },
  { id: 'Vin', label: 'Vin', dx: 148, dy: 163 },
  { id: 'A0', label: 'A0', dx: 168, dy: 163 },
  { id: 'A1', label: 'A1', dx: 176, dy: 163 },
  { id: 'A2', label: 'A2', dx: 184, dy: 163 },
  { id: 'A3', label: 'A3', dx: 192, dy: 163 },
  { id: 'A4', label: 'A4', dx: 200, dy: 163 },
  { id: 'A5', label: 'A5', dx: 208, dy: 163 },
];

export const ESP32_PIN_ANCHORS = [
  { id: 'GPIO4', label: 'GPIO4', dx: 162, dy: 45 },
  { id: 'GPIO5', label: 'GPIO5', dx: 162, dy: 60 },
  { id: 'GPIO18', label: 'GPIO18', dx: 162, dy: 75 },
  { id: 'GPIO19', label: 'GPIO19', dx: 162, dy: 90 },
  { id: 'GPIO21', label: 'SDA (21)', dx: 162, dy: 105 },
  { id: 'GPIO22', label: 'SCL (22)', dx: 162, dy: 120 },
  { id: 'GPIO26', label: 'GPIO26', dx: 9, dy: 105 },
  { id: 'GPIO27', label: 'GPIO27', dx: 9, dy: 120 },
  { id: '3.3V', label: '3V3', dx: 9, dy: 30 },
  { id: 'GND', label: 'GND', dx: 9, dy: 45 },
];

export const DIY_COMPONENT_CATALOG = [
  {
    category: 'Basic',
    type: 'led',
    color: 'red',
    name: 'LED Merah 5mm',
    partNumber: 'LED-5MM-RED',
    role: 'Indikator Output Digital/PWM',
    specs: 'Forward Voltage 2.0V, Arus 15–20mA (gunakan Resistor 220Ω).',
    functionSummary: 'Menyala merah terang ketika menerima tegangan HIGH atau sinyal PWM.',
    pinAnchors: [
      { id: 'A', label: 'Anoda (+)', dx: 16, dy: 56 },
      { id: 'K', label: 'Katoda (-)', dx: 28, dy: 56 },
    ],
  },
  {
    category: 'Basic',
    type: 'led',
    color: 'amber',
    name: 'LED Kuning 5mm',
    partNumber: 'LED-5MM-YELLOW',
    role: 'Indikator Peringatan / Lampu',
    specs: 'Forward Voltage 2.1V, Arus 15–20mA.',
    functionSummary: 'Menyala kuning hangat untuk indikator status atau penerangan.',
    pinAnchors: [
      { id: 'A', label: 'Anoda (+)', dx: 16, dy: 56 },
      { id: 'K', label: 'Katoda (-)', dx: 28, dy: 56 },
    ],
  },
  {
    category: 'Basic',
    type: 'led',
    color: 'green',
    name: 'LED Hijau 5mm',
    partNumber: 'LED-5MM-GREEN',
    role: 'Indikator Status Aktif',
    specs: 'Forward Voltage 2.2V, Arus 15–20mA.',
    functionSummary: 'Menyala hijau ketika sistem aktif atau jalur terbuka.',
    pinAnchors: [
      { id: 'A', label: 'Anoda (+)', dx: 16, dy: 56 },
      { id: 'K', label: 'Katoda (-)', dx: 28, dy: 56 },
    ],
  },
  {
    category: 'Basic',
    type: 'led',
    color: 'blue',
    name: 'LED Biru 5mm',
    partNumber: 'LED-5MM-BLUE',
    role: 'Indikator Koneksi / Data',
    specs: 'Forward Voltage 3.0V, Arus 15–20mA.',
    functionSummary: 'Menyala biru terang untuk indikator Wi-Fi/serial atau sinyal PWM.',
    pinAnchors: [
      { id: 'A', label: 'Anoda (+)', dx: 16, dy: 56 },
      { id: 'K', label: 'Katoda (-)', dx: 28, dy: 56 },
    ],
  },
  {
    category: 'Basic',
    type: 'rgb-led',
    name: 'RGB LED (Common Cathode)',
    partNumber: 'LED-5MM-RGB',
    role: 'Lampu Multi-Warna Red/Green/Blue',
    specs: '4 kaki: Merah (R), Common GND (-), Hijau (G), Biru (B).',
    functionSummary: 'Memancarkan campuran jutaan warna menggunakan 3 pin PWM sekaligus.',
    pinAnchors: [
      { id: 'R', label: 'R', dx: 9, dy: 56 },
      { id: 'GND', label: 'GND', dx: 18, dy: 57 },
      { id: 'G', label: 'G', dx: 27, dy: 57 },
      { id: 'B', label: 'B', dx: 35, dy: 56 },
    ],
  },
  {
    category: 'Basic',
    type: 'button',
    name: 'Pushbutton',
    partNumber: 'SW-PUSH-6x6mm',
    role: 'Input Saklar Tekan Digital',
    specs: 'Normally Open (NO), kompatibel INPUT_PULLUP.',
    functionSummary: 'Mengirim sinyal LOW/HIGH ke pin digital saat tombol ditekan.',
    pinAnchors: [
      { id: 'P1', label: 'Pin 1', dx: 0, dy: 24 },
      { id: 'P2', label: 'Pin 2', dx: 58, dy: 24 },
    ],
  },
  {
    category: 'Basic',
    type: 'resistor',
    ohms: '220',
    name: 'Resistor 220Ω',
    partNumber: 'Carbon Film 220Ω 1/4W',
    role: 'Pembatas Arus LED / Basis Transistor',
    specs: '220 Ohm ±5% (Merah-Merah-Coklat-Emas).',
    functionSummary: 'Membatasi arus listrik agar LED atau Basis transistor tidak kelebihan arus.',
    pinAnchors: [
      { id: 'L1', label: 'Kaki 1', dx: 0, dy: 14 },
      { id: 'L2', label: 'Kaki 2', dx: 74, dy: 14 },
    ],
  },
  {
    category: 'Basic',
    type: 'resistor',
    ohms: '10k',
    name: 'Resistor 10kΩ',
    partNumber: 'Carbon Film 10kΩ 1/4W',
    role: 'Pull-Down / Pembagi Tegangan Sensor',
    specs: '10.000 Ohm ±5% (Coklat-Hitam-Oranye-Emas).',
    functionSummary: 'Digunakan sebagai resistor pull-up/pull-down tombol atau pasangan sensor LDR.',
    pinAnchors: [
      { id: 'L1', label: 'Kaki 1', dx: 0, dy: 14 },
      { id: 'L2', label: 'Kaki 2', dx: 74, dy: 14 },
    ],
  },
  {
    category: 'Basic',
    type: 'potentiometer',
    name: 'Potentiometer',
    partNumber: 'B10K Rotary Module',
    role: 'Input Pembagi Tegangan Analog (0–1023)',
    specs: 'Resistansi variabel 10kΩ (Pin: GND, SIG, VCC).',
    functionSummary: 'Mengubah posisi putaran kenop menjadi tegangan analog 0–5V untuk dibaca oleh analogRead().',
    pinAnchors: [
      { id: 'GND', label: 'GND', dx: 28, dy: 72 },
      { id: 'SIG', label: 'SIG', dx: 37, dy: 72 },
      { id: 'VCC', label: 'VCC', dx: 46, dy: 72 },
    ],
  },
  {
    category: 'Basic',
    type: 'transistor',
    name: 'Transistor NPN 2N2222',
    partNumber: '2N2222A TO-92',
    role: 'Saklar Elektronik & Penguat Arus',
    specs: 'NPN BJT, Ic max 600mA, Vce 40V (Pin: E-B-C).',
    functionSummary: 'Mengendalikan beban arus besar menggunakan sinyal kecil dari pin Arduino pada kaki Base (B).',
    pinAnchors: [
      { id: 'E', label: 'Emitter (E)', dx: 14, dy: 58 },
      { id: 'B', label: 'Base (B)', dx: 26, dy: 58 },
      { id: 'C', label: 'Collector (C)', dx: 38, dy: 58 },
    ],
  },
  {
    category: 'Basic',
    type: 'buzzer',
    name: 'Piezo Buzzer 5V',
    partNumber: 'Piezo Speaker 5V',
    role: 'Aktuator Suara / Alarm',
    specs: 'Nada via fungsi tone(pin, freq).',
    functionSummary: 'Menghasilkan bunyi klik atau nada alarm saat diberi sinyal PWM/tone.',
    pinAnchors: [
      { id: 'NEG', label: '-', dx: 18, dy: 60 },
      { id: 'POS', label: '+', dx: 34, dy: 60 },
    ],
  },
  {
    category: 'Display',
    type: 'sevenseg1',
    name: '7-Segment 1-Digit',
    partNumber: '5161AS Common Cathode',
    role: 'Penampil Angka Tunggal (0–9)',
    specs: '7 segmen LED + 1 titik desimal (dp).',
    functionSummary: 'Menampilkan angka 0 sampai 9 berbasis kontrol pin digital.',
    pinAnchors: [
      { id: 'C1', label: 'COM', dx: 11, dy: 58 },
      { id: 'A', label: 'Seg A', dx: 19, dy: 58 },
      { id: 'B', label: 'Seg B', dx: 27, dy: 58 },
      { id: 'C', label: 'Seg C', dx: 35, dy: 58 },
    ],
  },
  {
    category: 'Display',
    type: 'oled',
    name: 'SSD1306 OLED display',
    partNumber: 'SSD1306 I2C 0.96"',
    role: 'Layar Grafis I2C',
    specs: 'I2C 0x3C (SDA & SCL).',
    functionSummary: 'Menampilkan teks, grafik, dan animasi piksel monokrom.',
    pinAnchors: [
      { id: 'GND', label: 'GND', dx: 26, dy: 9 },
      { id: 'VCC', label: 'VCC', dx: 40, dy: 9 },
      { id: 'SCL', label: 'SCL', dx: 54, dy: 9 },
      { id: 'SDA', label: 'SDA', dx: 68, dy: 9 },
    ],
  },
  {
    category: 'Display',
    type: 'tm1637',
    name: '4-Digit 7-Segment TM1637',
    partNumber: 'TM1637 Red 0.36"',
    role: 'Tampilan Angka 4 Digit',
    specs: '2 pin data CLK & DIO.',
    functionSummary: 'Menampilkan angka counter, timer, atau skor 4 digit.',
    pinAnchors: [
      { id: 'CLK', label: 'CLK', dx: 120, dy: 19 },
      { id: 'DIO', label: 'DIO', dx: 120, dy: 29 },
      { id: 'VCC', label: 'VCC', dx: 120, dy: 39 },
      { id: 'GND', label: 'GND', dx: 120, dy: 49 },
    ],
  },
  {
    category: 'Display',
    type: 'lcd1602',
    name: 'LCD 16x2 (I2C)',
    partNumber: 'HD44780 + PCF8574',
    role: 'Layar Teks 16×2 Karakter',
    specs: 'Alamat I2C 0x27.',
    functionSummary: 'Menampilkan teks status sensor hingga 2 baris 16 kolom.',
    pinAnchors: [
      { id: 'SDA', label: 'SDA', dx: 20, dy: 72 },
      { id: 'SCL', label: 'SCL', dx: 35, dy: 72 },
    ],
  },
  {
    category: 'Sensors & Actuators',
    type: 'servo',
    name: 'Micro Servo SG90',
    partNumber: 'TowerPro SG90',
    role: 'Aktuator Sudut 0°–180°',
    specs: 'PWM 50Hz (Library <Servo.h>).',
    functionSummary: 'Memutar tuas servo secara presisi sesuai perintah sudut.',
    pinAnchors: [
      { id: 'SIG', label: 'Signal', dx: 4, dy: 26 },
      { id: 'VCC', label: '5V', dx: 4, dy: 36 },
      { id: 'GND', label: 'GND', dx: 4, dy: 46 },
    ],
  },
  {
    category: 'Sensors & Actuators',
    type: 'ultrasonic',
    name: 'Ultrasonik HC-SR04',
    partNumber: 'HC-SR04',
    role: 'Sensor Jarak Non-Kontak',
    specs: 'Jangkauan 2–400cm (TRIG & ECHO).',
    functionSummary: 'Mengukur jarak objek menggunakan pantulan gelombang ultrasonik.',
    pinAnchors: [
      { id: 'VCC', label: 'VCC', dx: 44, dy: 58 },
      { id: 'TRIG', label: 'TRIG', dx: 58, dy: 58 },
      { id: 'ECHO', label: 'ECHO', dx: 72, dy: 58 },
      { id: 'GND', label: 'GND', dx: 86, dy: 58 },
    ],
  },
  {
    category: 'Sensors & Actuators',
    type: 'dht22',
    name: 'Sensor Suhu DHT22',
    partNumber: 'AM2302 / DHT22',
    role: 'Sensor Suhu & Kelembaban',
    specs: 'Single-wire digital sensor.',
    functionSummary: 'Membaca suhu ruangan dan kelembaban relatif secara presisi.',
    pinAnchors: [
      { id: 'VCC', label: 'VCC', dx: 18, dy: 74 },
      { id: 'DATA', label: 'DATA', dx: 30, dy: 74 },
      { id: 'GND', label: 'GND', dx: 48, dy: 74 },
    ],
  },
  {
    category: 'Sensors & Actuators',
    type: 'ldr',
    name: 'Sensor Cahaya LDR',
    partNumber: 'GL5528 Photoresistor',
    role: 'Sensor Intensitas Cahaya',
    specs: 'Output analog A0–A5.',
    functionSummary: 'Mengubah intensitas cahaya menjadi perubahan nilai tegangan analog.',
    pinAnchors: [
      { id: 'OUT', label: 'OUT', dx: 28, dy: 54 },
    ],
  },
  {
    category: 'Sensors & Actuators',
    type: 'relay',
    name: 'Modul Relay 5V + Kipas',
    partNumber: 'SRD-05VDC-SL-C',
    role: 'Saklar Beban Daya Tinggi',
    specs: 'Optocoupler isolation, 10A max.',
    functionSummary: 'Menyalakan motor kipas/lampu AC melalui sinyal kontrol rendah.',
    pinAnchors: [
      { id: 'IN', label: 'IN', dx: 4, dy: 27 },
      { id: 'VCC', label: 'VCC', dx: 4, dy: 38 },
      { id: 'GND', label: 'GND', dx: 4, dy: 49 },
    ],
  },
  {
    category: 'Sensors & Actuators',
    type: 'pir',
    name: 'Sensor Gerak PIR (HC-SR501)',
    partNumber: 'HC-SR501 Pyroelectric',
    role: 'Detektor Gerakan Manusia',
    specs: 'Jarak deteksi hingga 7m, output digital HIGH/LOW.',
    functionSummary: 'Mendeteksi pancaran inframerah pasif (gerakan manusia/hewan) untuk sistem alarm atau lampu otomatis.',
    pinAnchors: [
      { id: 'VCC', label: 'VCC', dx: 23, dy: 74 },
      { id: 'OUT', label: 'OUT', dx: 35, dy: 74 },
      { id: 'GND', label: 'GND', dx: 47, dy: 74 },
    ],
  },
  {
    category: 'Sensors & Actuators',
    type: 'mq2',
    name: 'Sensor Gas & Asap MQ-2',
    partNumber: 'MQ-2 Gas Module',
    role: 'Detektor Kebocoran LPG & Asap',
    specs: 'Mendeteksi LPG, Metana, CO, & asap; output AO & DO.',
    functionSummary: 'Mengukur konsentrasi gas mudah terbakar dan asap di udara secara analog maupun digital.',
    pinAnchors: [
      { id: 'VCC', label: 'VCC', dx: 15, dy: 74 },
      { id: 'GND', label: 'GND', dx: 27, dy: 74 },
      { id: 'DO', label: 'DO', dx: 39, dy: 74 },
      { id: 'AO', label: 'AO', dx: 51, dy: 74 },
    ],
  },
];

export const IOT_TEMPLATES = [
  {
    id: 'potentiometer-analog',
    title: 'Potensiometer Analog (A0 + Serial)',
    subtitle: 'Arduino Uno R3 + Modul Potensiometer 3D & Pembacaan ADC 0–1023',
    level: 'Pemula',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'Analog ADC 10-bit (0–1023)',
    estimatedTime: '10 Menit',
    description:
      'Latihan dasar membaca nilai tegangan analog variabel dari Potensiometer menggunakan pin A0 Arduino Uno dan menampilkannya secara real-time di Serial Monitor.',
    learningObjectives: [
      'Memahami pembagi tegangan variabel pada modul Potensiometer (VCC, SIG, GND)',
      'Membaca sinyal analog 0–5V menjadi angka digital 0–1023 lewat fungsi analogRead(A0)',
    ],
    defaultInputs: { potentiometerValue: 512 },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P (5V / 16MHz)',
        role: 'Pembaca Analog Input (ADC)',
        x: 245,
        y: 80,
        pins: [
          { pin: 'A0', target: 'Pin SIG Potensiometer' },
          { pin: '5V & GND', target: 'VCC & GND Potensiometer' },
        ],
        specs: 'ADC internal 10-bit (resolusi 0–1023), 5V referensi.',
        functionSummary: 'Mengubah tegangan analog dari potensiometer di pin A0 menjadi angka 0–1023 dan mengirimkannya ke Serial Monitor.',
      },
      {
        id: 'pot-main',
        type: 'potentiometer',
        name: 'Potensiometer Modul 10kΩ',
        partNumber: 'B10K Rotary Potentiometer',
        role: 'Sensor Putar Pembagi Tegangan Analog',
        x: 280,
        y: 282,
        pins: [
          { pin: 'GND', target: 'Pin GND Arduino' },
          { pin: 'SIG', target: 'Pin A0 Arduino' },
          { pin: 'VCC', target: 'Pin 5V Arduino' },
        ],
        specs: 'Putaran 270°, tegangan output 0V–5V.',
        functionSummary: 'Mengatur besar tegangan output SIG ketika kenop metalik diputar.',
      },
    ],
    wires: [
      { points: '369,243 369,256 260,256 260,368 326,368 326,354', color: '#ef4444', label: '5V → POT VCC' },
      { points: '377,243 377,264 308,264 308,354', color: '#111827', label: 'GND → POT GND' },
      { points: '413,243 413,272 346,272 346,360 317,360 317,354', color: '#22c55e', label: 'A0 → POT SIG' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 80, "left": 245 },
    { "type": "wokwi-potentiometer", "id": "pot1", "top": 282, "left": 280 }
  ],
  "connections": [
    [ "pot1:VCC", "uno:5V", "red" ],
    [ "pot1:GND", "uno:GND.2", "black" ],
    [ "pot1:SIG", "uno:A0", "green" ]
  ]
}`,
    code: `const int POT = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int nilai = analogRead(POT);

  Serial.print("Nilai analog: ");
  Serial.println(nilai);

  delay(500);
}`,
  },
  {
    id: 'wokwi-arcade-dino',
    title: 'Arcade Counter & OLED SSD1306',
    subtitle: 'Arduino Uno R3 + TM1637 7-Segment + OLED SSD1306 + Rotary KY-040 + Buzzer',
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
        x: 50,
        y: 150,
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
        x: 345,
        y: 36,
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
        x: 540,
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
        x: 475,
        y: 148,
        pins: [
          { pin: 'GND', target: 'GND Arduino' },
          { pin: 'VCC', target: '5V Arduino' },
          { pin: 'SCL', target: 'Pin A5 (SCL) Arduino' },
          { pin: 'SDA', target: 'Pin A4 (SDA) Arduino' },
        ],
        specs: 'Resolusi 128×64 piksel monokrom, komunikasi I2C (alamat 0x3C).',
        functionSummary:
          'Menampilkan animasi grafis Dino / level bar, nilai encoder, serta status game secara tajam.',
      },
      {
        id: 'ky040-encoder',
        type: 'encoder',
        name: 'Rotary Encoder KY-040',
        partNumber: 'KY-040 Incremental + Push Switch',
        role: 'Input Putar 360° & Tombol Klik',
        x: 420,
        y: 274,
        pins: [
          { pin: 'CLK', target: 'Pin D2 (Interrupt)' },
          { pin: 'DT', target: 'Pin D4' },
          { pin: 'SW', target: 'Pin D3 (Tombol Tekan)' },
          { pin: '+', target: '5V Arduino' },
          { pin: 'GND', target: 'GND Arduino' },
        ],
        specs: '20 pulsa per putaran penuh (360°), dilengkapi saklar tekan terintegrasi (SW).',
        functionSummary:
          'Mendeteksi arah putaran searah/berlawanan jarum jam untuk menaik-turunkan skor, serta tombol tekan untuk aksi lompat.',
      },
    ],
    wires: [
      { points: '174,159 174,16 618,16 618,116 574,116 574,98', color: '#a855f7', label: 'D10 → Buzzer +' },
      { points: '142,159 142,126 558,126 558,98', color: '#111827', label: 'GND → Buzzer -' },
      { points: '214,159 214,22 490,22 490,55 465,55', color: '#22c55e', label: 'D6 → TM1637 CLK' },
      { points: '222,159 222,30 482,30 482,65 465,65', color: '#16a34a', label: 'D5 → TM1637 DIO' },
      { points: '174,313 174,358 602,358 602,314 508,314', color: '#ef4444', label: '5V → Modules' },
      { points: '182,313 182,368 614,368 614,324 508,324', color: '#1f2937', label: 'GND → Modules' },
      { points: '246,159 246,134 535,134 535,284 508,284', color: '#f97316', label: 'D2 → KY040 CLK' },
      { points: '230,159 230,141 527,141 527,294 508,294', color: '#eab308', label: 'D4 → KY040 DT' },
      { points: '238,159 238,148 519,148 519,304 508,304', color: '#94a3b8', label: 'D3 → KY040 SW' },
      { points: '250,313 250,348 558,348 558,138 543,138 543,157', color: '#22c55e', label: 'A4 (SDA) → OLED SDA' },
      { points: '258,313 258,339 548,339 548,142 529,142 529,157', color: '#3b82f6', label: 'A5 (SCL) → OLED SCL' },
    ],
    diagramJson: `{
  "version": 1,
  "author": "Permata AI IoT Studio",
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 150, "left": 50 },
    { "type": "wokwi-tm1637-7segment", "id": "sevseg1", "top": 36, "left": 345, "attrs": { "color": "red" } },
    { "type": "board-ssd1306", "id": "oled1", "top": 148, "left": 475 },
    { "type": "wokwi-ky-040", "id": "encoder1", "top": 274, "left": 420 },
    { "type": "wokwi-buzzer", "id": "bz1", "top": 38, "left": 540 }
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
        x: 50,
        y: 150,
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
        x: 345,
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
        x: 495,
        y: 55,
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
        x: 420,
        y: 235,
        pins: [
          { pin: 'Pin A', target: 'Pin Digital D2' },
          { pin: 'Pin B', target: 'GND Arduino' },
        ],
        specs: 'Normally Open (NO). Saat ditekan menghubungkan D2 ke GND (LOW).',
        functionSummary: 'Mengirim sinyal input digital ke pin D2 ketika ditekan pengguna.',
      },
    ],
    wires: [
      { points: '150,159 150,109 345,109', color: '#ef4444', label: 'D13 → R1' },
      { points: '419,109 511,109', color: '#f97316', label: 'R1 → LED+' },
      { points: '523,111 523,134 142,134 142,159', color: '#1f2937', label: 'LED- → GND' },
      { points: '246,159 246,259 420,259', color: '#3b82f6', label: 'D2 → BTN' },
      { points: '478,259 500,259 500,336 182,336 182,313', color: '#1f2937', label: 'BTN → GND' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 150, "left": 50 },
    { "type": "wokwi-resistor", "id": "r1", "top": 95, "left": 345, "attrs": { "value": "220" } },
    { "type": "wokwi-led", "id": "led1", "top": 55, "left": 495, "attrs": { "color": "red" } },
    { "type": "wokwi-pushbutton", "id": "btn1", "top": 235, "left": 420 }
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
    id: 'transistor-driver',
    title: 'Saklar Transistor 2N2222 + LED',
    subtitle: 'Pengendali Arus Menggunakan Transistor NPN BJT & Resistor Basis',
    level: 'Menengah',
    board: 'uno',
    boardName: 'Arduino Uno R3 (ATmega328P)',
    protocol: 'BJT Transistor Switching (D9 + Tombol D2)',
    estimatedTime: '15 Menit',
    description:
      'Pelajari cara menggunakan Transistor NPN (2N2222) sebagai saklar elektronik: arus kecil dari pin D9 mengalir melewati resistor 220Ω ke kaki Base (B), mengaktifkan jalur Collector (C) ke Emitter (E) untuk menyalakan beban LED berarus lebih besar.',
    learningObjectives: [
      'Memahami fungsi kaki Emitter (E), Base (B), dan Collector (C) pada Transistor NPN',
      'Menggunakan pin PWM Arduino sebagai sinyal trigger saklar transistor',
    ],
    defaultInputs: { buttonPressed: false },
    components: [
      {
        id: 'board-uno',
        type: 'board',
        name: 'Arduino Uno R3',
        partNumber: 'ATmega328P',
        role: 'Pemberi Sinyal Base Transistor',
        x: 50,
        y: 150,
        pins: [
          { pin: 'D9', target: 'Resistor R1 → Base (B) Transistor' },
          { pin: 'D2', target: 'Push Button Kontrol' },
          { pin: '5V & GND', target: 'Daya Kolektor & Emitter' },
        ],
        specs: 'Tegangan sinyal pin 5V, batas aman pin I/O 20–40mA.',
        functionSummary: 'Mengirim arus kecil pemicu transistor pada kaki Base melalui pin D9.',
      },
      {
        id: 'resistor-base',
        type: 'resistor',
        name: 'Resistor Basis 220Ω',
        partNumber: 'Resistor 220Ω 1/4W',
        role: 'Pembatas Arus Basis Transistor',
        x: 340,
        y: 195,
        pins: [{ pin: 'Kaki 1', target: 'Pin D9' }, { pin: 'Kaki 2', target: 'Base (B) 2N2222' }],
        specs: '220Ω ±5%.',
        functionSummary: 'Mengatur arus masuk menuju Base (B) agar transistor masuk daerah saturasi secara aman.',
      },
      {
        id: 'npn-2n2222',
        type: 'transistor',
        name: 'Transistor NPN 2N2222',
        partNumber: '2N2222A (TO-92)',
        role: 'Saklar Elektronik Penguat Arus',
        x: 455,
        y: 185,
        pins: [
          { pin: 'Emitter (E)', target: 'GND Arduino' },
          { pin: 'Base (B)', target: 'Resistor dari Pin D9' },
          { pin: 'Collector (C)', target: 'Katoda (-) LED Daya' },
        ],
        specs: 'NPN Silicon, Ic max 600mA.',
        functionSummary: 'Menghubungkan katoda LED ke GND saat kaki Base (B) diberi sinyal HIGH dari pin D9.',
      },
      {
        id: 'led-power',
        type: 'led',
        color: 'green',
        name: 'LED Hijau Indikator',
        partNumber: 'LED-5MM-GREEN',
        role: 'Beban yang Dikendalikan Transistor',
        x: 485,
        y: 65,
        pins: [{ pin: 'Anoda (+)', target: '5V Arduino' }, { pin: 'Katoda (-)', target: 'Collector (C) Transistor' }],
        specs: 'Forward Voltage 2.2V.',
        functionSummary: 'Menyala terang saat jalur Collector-Emitter transistor konduksi (ON).',
      },
      {
        id: 'btn-trig',
        type: 'button',
        name: 'Tombol Trigger D2',
        partNumber: 'SW-PUSH-6x6mm',
        role: 'Kontrol ON/OFF Transistor',
        x: 350,
        y: 280,
        pins: [{ pin: 'Pin 1', target: 'Pin D2' }, { pin: 'Pin 2', target: 'GND' }],
        specs: 'INPUT_PULLUP aktif LOW.',
        functionSummary: 'Mengubah status saklar transistor ketika tombol ditekan.',
      },
    ],
    wires: [
      { points: '182,159 182,140 325,140 325,209 340,209', color: '#f97316', label: 'D9 → R_Base' },
      { points: '414,209 481,209 481,243', color: '#eab308', label: 'R_Base → Base (B)' },
      { points: '493,243 493,145 513,145 513,121', color: '#22c55e', label: 'Collector → LED-' },
      { points: '501,121 501,346 174,346 174,313', color: '#ef4444', label: '5V → LED+' },
      { points: '469,243 469,336 182,336 182,313', color: '#1f2937', label: 'Emitter → GND' },
      { points: '246,159 246,304 350,304', color: '#3b82f6', label: 'D2 → Button' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 150, "left": 50 },
    { "type": "wokwi-resistor", "id": "r_base", "top": 195, "left": 340, "attrs": { "value": "220" } },
    { "type": "wokwi-npn-transistor", "id": "q1", "top": 185, "left": 455, "attrs": { "model": "2N2222" } },
    { "type": "wokwi-led", "id": "led1", "top": 65, "left": 485, "attrs": { "color": "green" } },
    { "type": "wokwi-pushbutton", "id": "btn1", "top": 280, "left": 350 }
  ]
}`,
    code: `// Template 3: Saklar Transistor NPN 2N2222 + LED
const int PIN_BASE = 9;
const int PIN_BTN  = 2;
bool driverOn = false;

void setup() {
  Serial.begin(9600);
  pinMode(PIN_BASE, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  Serial.println("Tekan tombol untuk mengaktifkan Basis Transistor 2N2222.");
}

void loop() {
  if (digitalRead(PIN_BTN) == LOW) {
    driverOn = !driverOn;
    digitalWrite(PIN_BASE, driverOn ? HIGH : LOW);
    Serial.println(driverOn ? "Transistor ON -> LED Menyala" : "Transistor OFF");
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
        x: 50,
        y: 150,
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
        x: 370,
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
        x: 455,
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
        x: 540,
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
        x: 430,
        y: 235,
        pins: [{ pin: 'Pin A', target: 'D2' }, { pin: 'Pin B', target: 'GND' }],
        specs: 'INPUT_PULLUP aktif rendah (LOW).',
        functionSummary: 'Mempercepat transisi lampu menjadi merah bagi penyeberang.',
      },
    ],
    wires: [
      { points: '150,159 150,130 386,130 386,111', color: '#ef4444', label: 'D13 → Merah' },
      { points: '158,159 158,122 471,122 471,111', color: '#eab308', label: 'D12 → Kuning' },
      { points: '166,159 166,114 556,114 556,111', color: '#22c55e', label: 'D11 → Hijau' },
      { points: '246,159 246,259 430,259', color: '#3b82f6', label: 'D2 → Tombol' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 150, "left": 50 },
    { "type": "wokwi-led", "id": "led_r", "top": 55, "left": 370, "attrs": { "color": "red" } },
    { "type": "wokwi-led", "id": "led_y", "top": 55, "left": 455, "attrs": { "color": "yellow" } },
    { "type": "wokwi-led", "id": "led_g", "top": 55, "left": 540, "attrs": { "color": "green" } },
    { "type": "wokwi-pushbutton", "id": "btn_ped", "top": 235, "left": 430 }
  ]
}`,
    code: `// Template 4: Lampu Lalu Lintas Pintar + Tombol Penyeberangan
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
        x: 50,
        y: 150,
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
        x: 375,
        y: 45,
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
        x: 470,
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
        x: 360,
        y: 255,
        pins: [{ pin: '+', target: 'D4' }, { pin: '-', target: 'GND' }],
        specs: 'Output suara 85dB.',
        functionSummary: 'Berbunyi singkat ketika palang mulai terbuka.',
      },
    ],
    wires: [
      { points: '206,159 206,125 433,125 433,103', color: '#06b6d4', label: 'D7 → TRIG' },
      { points: '214,159 214,133 447,133 447,103', color: '#8b5cf6', label: 'D6 → ECHO' },
      { points: '182,159 182,141 474,141 474,211', color: '#f97316', label: 'D9 → Servo' },
      { points: '230,159 230,280 360,280', color: '#ec4899', label: 'D4 → Buzzer' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 150, "left": 50 },
    { "type": "wokwi-hc-sr04", "id": "ultrasonic1", "top": 45, "left": 375 },
    { "type": "wokwi-servo", "id": "servo1", "top": 185, "left": 470 },
    { "type": "wokwi-buzzer", "id": "bz1", "top": 255, "left": 360 }
  ]
}`,
    code: `// Template 5: Palang Pintu Otomatis (HC-SR04 + Servo SG90 + Buzzer)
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
        x: 50,
        y: 150,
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
        x: 355,
        y: 40,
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
        x: 440,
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
        x: 390,
        y: 255,
        pins: [{ pin: 'IN', target: 'D8' }, { pin: 'COM/NO', target: 'Motor Kipas' }],
        specs: 'Optocoupler isolation, maks 10A 250VAC.',
        functionSummary: 'Menyalakan kipas otomatis ketika suhu mencapai >= 30°C.',
      },
    ],
    wires: [
      { points: '246,159 246,125 385,125 385,114', color: '#eab308', label: 'D2 → DHT22' },
      { points: '250,313 250,340 475,340 475,207', color: '#22c55e', label: 'A4 (SDA) → LCD' },
      { points: '258,313 258,332 465,332 465,207', color: '#3b82f6', label: 'A5 (SCL) → LCD' },
      { points: '190,159 190,138 340,138 340,282 394,282', color: '#ef4444', label: 'D8 → Relay IN' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 150, "left": 50 },
    { "type": "wokwi-dht22", "id": "dht1", "top": 40, "left": 355 },
    { "type": "wokwi-lcd1602", "id": "lcd1", "top": 135, "left": 440 },
    { "type": "wokwi-relay-module", "id": "relay1", "top": 255, "left": 390 }
  ]
}`,
    code: `// Template 6: DHT22 + LCD 16x2 I2C + Kipas Relay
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
        x: 50,
        y: 150,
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
        x: 380,
        y: 65,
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
        x: 475,
        y: 210,
        pins: [{ pin: 'Anoda (+)', target: 'D9 PWM' }, { pin: 'Katoda (-)', target: 'GND' }],
        specs: 'Dikendalikan via analogWrite(9, pwm).',
        functionSummary: 'Menyala terang saat malam hari dan padam saat siang.',
      },
    ],
    wires: [
      { points: '218,313 218,340 408,340 408,122', color: '#eab308', label: 'A0 → LDR' },
      { points: '182,159 182,135 491,135 491,266', color: '#f97316', label: 'D9 (PWM) → Lampu' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "wokwi-arduino-uno", "id": "uno", "top": 150, "left": 50 },
    { "type": "wokwi-photoresistor-sensor", "id": "ldr1", "top": 65, "left": 380 },
    { "type": "wokwi-led", "id": "led1", "top": 210, "left": 475, "attrs": { "color": "yellow" } }
  ]
}`,
    code: `// Template 7: Lampu Jalan Otomatis LDR + PWM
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
        x: 70,
        y: 115,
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
        x: 380,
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
        x: 380,
        y: 225,
        pins: [{ pin: 'IN', target: 'GPIO 26 ESP32' }],
        specs: 'Kendali dua arah via topik actuators/home/relay.',
        functionSummary: 'Menyalakan atau mematikan perangkat berdasarkan perintah MQTT.',
      },
    ],
    wires: [
      { points: '240,160 330,160 330,105 380,105', color: '#06b6d4', label: 'GPIO 4 → DHT22' },
      { points: '240,225 320,225 320,252 384,252', color: '#a855f7', label: 'GPIO 26 → Relay' },
    ],
    diagramJson: `{
  "version": 1,
  "editor": "permata-wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp32", "top": 115, "left": 70 },
    { "type": "wokwi-dht22", "id": "dht1", "top": 65, "left": 380 },
    { "type": "wokwi-relay-module", "id": "relay1", "top": 225, "left": 380 }
  ]
}`,
    code: `// Template 8: ESP32 Smart Home IoT + MQTT Telemetry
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
