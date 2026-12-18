"""Projects 11-20 for RoboMart Robotics Projects Library."""

PROJECTS_PART_2 = [
    {
        "title": "Smart Waste Sorting Robot",
        "short_description": "AI conveyor/bin classifier combining computer vision and inductive/capacitive sensors to sort plastic, metal, and organic waste.",
        "description": "An automated eco-robotics sorting system that classifies discarded items into Metal, Plastic/Dry, and Organic/Wet bins. Combining a Raspberry Pi camera classifier (MobileNetV2) with an inductive proximity sensor and servo diverter flaps, it routes waste accurately in real time.",
        "categories": ["AI & Machine Learning", "Computer Vision", "Industrial Robotics"],
        "difficulty_level": "Advanced",
        "estimated_budget_pkr": 32000,
        "popularity_score": 93,
        "favorites_count": 36,
        "ai_technology": "MobileNetV2 Waste Classification + Inductive Metal Fusion",
        "objectives": [
            "Classify recyclable plastic/paper vs organic waste via lightweight CNN inference.",
            "Detect metallic cans reliably using an LJ12A3 inductive proximity sensor.",
            "Actuate a multi-bin servo diverter chute within 400ms of item detection.",
            "Log bin fill levels using ultrasonic depth sensing.",
        ],
        "required_components": [
            {"name": "Raspberry Pi 4 / ESP32-CAM", "quantity": "1x", "notes": "Edge image classification"},
            {"name": "Arduino Uno R3", "quantity": "1x", "notes": "Sensor & servo chute controller"},
            {"name": "LJ12A3-4-Z/BX Inductive Proximity Sensor", "quantity": "1x", "notes": "Ferrous & non-ferrous metal detection"},
            {"name": "Raindrop / Capacitive Moisture Sensor", "quantity": "1x", "notes": "Wet organic verification"},
            {"name": "2x MG995 High-Torque Servos", "quantity": "2x", "notes": "Trapdoor & bin selector chute"},
            {"name": "3-Compartment Acrylic Sorting Frame", "quantity": "1x", "notes": "Metal / Plastic / Organic bins"},
        ],
        "working_principle": "When an IR break-beam sensor detects an item on the sorting tray, the inductive sensor checks for metal first. Simultaneously, the camera runs MobileNet inference to distinguish plastic/paper from organic waste. The Arduino rotates the selector chute over the target bin and drops the trapdoor.",
        "construction_steps": [
            {"step": 1, "title": "Build 3-Bin Frame & Rotating Chute", "description": "Construct a circular 3-bin base with a central servo-driven rotating funnel above it."},
            {"step": 2, "title": "Mount Inductive & IR Trigger Sensors", "description": "Fix the inductive sensor beneath the drop platform and align the IR obstacle sensor at the entry funnel."},
            {"step": 3, "title": "Mount Overhead Camera & LED Ring", "description": "Install the camera 25cm above the drop tray with diffuse white LED lighting for consistent frames."},
            {"step": 4, "title": "Train/Deploy TensorFlow Lite Model", "description": "Load a quantized TrashNet MobileNetV2 `.tflite` model onto the Raspberry Pi for <120ms inference."},
            {"step": 5, "title": "Test Multi-Material Sorting Accuracy", "description": "Drop aluminum cans, PET bottles, and fruit peels to verify chute alignment and sorting logs."},
        ],
        "circuit_explanation": "The LJ12A3 inductive sensor runs at 6–12V with an NPN output pulled up to 5V via a 10k resistor into Arduino D2. Raspberry Pi sends classification labels ('M', 'P', 'O') over USB serial to drive the MG995 chute servos on D9 and D10.",
        "circuit_connections": [
            {"source": "Raspberry Pi USB", "target": "Arduino Serial", "pin": "9600 Baud", "purpose": "Send vision class ('M'/'P'/'O')"},
            {"source": "LJ12A3 Inductive Out", "target": "Arduino D2", "pin": "Digital In", "purpose": "Immediate metal confirmation"},
            {"source": "MG995 Selector / Trapdoor", "target": "Arduino D9 / D10", "pin": "PWM", "purpose": "Aim chute & release waste"},
            {"source": "IR Entry Sensor", "target": "Arduino D4", "pin": "Digital In", "purpose": "Trigger classification cycle"},
        ],
        "code_language": "Python",
        "source_code": """import cv2
import numpy as np
import serial

# Demo inference stub using color/texture + TFLite pipeline
ser = serial.Serial("/dev/ttyUSB0", 9600, timeout=1)
CLASSES = ["O", "P", "M"]  # Organic, Plastic, Metal

def classify_frame(frame):
    hsv = cv2.cvtColor(cv2.resize(frame, (224, 224)), cv2.COLOR_BGR2HSV)
    # Replace with tflite_runtime interpreter invoke() for production TrashNet model
    saturation = np.mean(hsv[:, :, 1])
    if saturation > 95:
        return "O"  # Organic produce hues
    return "P"      # Plastic/Dry recyclable

cap = cv2.VideoCapture(0)
ret, img = cap.read()
if ret:
    label = classify_frame(img)
    ser.write(label.encode())
    print("Sorted waste as:", label)
cap.release()""",
        "applications": [
            "Smart university campus recycling kiosks",
            "Municipal automated MRF (Material Recovery Facility) pre-sorting",
            "Hospital and cafeteria zero-touch waste segregation",
            "Environmental AI sustainability demonstrations",
        ],
        "advantages": [
            "Hybrid sensor + vision fusion outperforms vision-only sorting on metallic foils",
            "Reduces manual contamination of recyclable streams",
            "Logs bin statistics for smart waste collection scheduling",
        ],
        "limitations": [
            "Single-item drop tray requires items to enter one at a time",
            "Dirty or crushed packaging reduces visual confidence",
            "Requires consistent overhead lighting inside the chamber",
        ],
        "team_name": "Team EcoSort AI (Demo)",
        "university": "Department of Artificial Intelligence (Demo)",
        "members": ["Zoya Ahmed", "Hamza Malik", "Bilal Qureshi"],
        "image_url": "/assets/images/projects/smart-waste-sorting-robot.svg",
        "gallery_images": ["/assets/images/projects/smart-waste-sorting-robot.svg", "/assets/images/project-ai-vision.svg"],
        "demo_video_url": "demo-simulation://waste-sorting",
    },
    {
        "title": "Voice Controlled Robot",
        "short_description": "Hands-free rover responding to spoken commands over Bluetooth/Wi-Fi speech recognition and Arduino motor control.",
        "description": "A voice-activated robotic rover that executes natural spoken directives ('move forward', 'turn left', 'stop', 'spin') using smartphone speech-to-text over HC-05 Bluetooth or an offline Elechouse Voice Recognition V3 module, paired with ultrasonic collision protection.",
        "categories": ["Arduino Projects", "AI & Machine Learning", "IoT Projects"],
        "difficulty_level": "Beginner",
        "estimated_budget_pkr": 7400,
        "popularity_score": 84,
        "favorites_count": 23,
        "ai_technology": "Speech-to-Intent Command Parsing & Ultrasonic Safety Override",
        "objectives": [
            "Convert spoken commands into structured serial directives reliably.",
            "Implement robust substring matching in Arduino C++ for natural phrasing.",
            "Enforce automatic ultrasonic braking so voice latency never causes crashes.",
            "Provide LED/buzzer acknowledgment for recognized commands.",
        ],
        "required_components": [
            {"name": "Arduino Uno R3", "quantity": "1x", "notes": "String command parser & drive"},
            {"name": "HC-05 Bluetooth Module", "quantity": "1x", "notes": "Receives speech-to-text strings"},
            {"name": "HC-SR04 Ultrasonic Sensor", "quantity": "1x", "notes": "Collision safety override"},
            {"name": "L298N Motor Driver + 4WD Chassis", "quantity": "1x", "notes": "Rover locomotion"},
            {"name": "Piezo Buzzer + Status RGB LED", "quantity": "1x", "notes": "Command confirmation beep"},
            {"name": "7.4V Li-ion Battery Pack", "quantity": "1x", "notes": "Onboard power"},
        ],
        "working_principle": "An Android Voice-to-Bluetooth app (or Python SpeechRecognition bridge) transcribes microphone audio into lowercase text strings terminated by newline. The Arduino reads the incoming string, matches keywords ('forward', 'left', 'right', 'back', 'stop'), and actuates the L298N while continuously polling HC-SR04 distance.",
        "construction_steps": [
            {"step": 1, "title": "Assemble 4WD Rover Base", "description": "Mount the four geared DC motors, wheels, and L298N driver on the chassis."},
            {"step": 2, "title": "Wire HC-05 with Level Shifting", "description": "Connect HC-05 TX to D10 and Arduino TX (D11) through a 1k/2k resistor divider to HC-05 RX."},
            {"step": 3, "title": "Add Front Ultrasonic Sensor", "description": "Mount HC-SR04 at the front edge so 'forward' automatically halts within 20cm of walls."},
            {"step": 4, "title": "Flash Keyword Parser Firmware", "description": "Upload the Serial string-matching sketch with a 50ms timeout."},
            {"step": 5, "title": "Test Voice Commands in Quiet & Noisy Rooms", "description": "Verify command recognition accuracy and emergency 'stop' response."},
        ],
        "circuit_explanation": "SoftwareSerial (D10/D11) captures speech text strings from HC-05, D12/D13 poll the front HC-SR04 sensor, and D4–D7 drive the L298N H-bridge.",
        "circuit_connections": [
            {"source": "HC-05 TX / RX", "target": "Arduino D10 / D11", "pin": "UART", "purpose": "Receive transcribed voice text"},
            {"source": "HC-SR04 Trig / Echo", "target": "Arduino D12 / D13", "pin": "Digital", "purpose": "Safety stop < 20cm"},
            {"source": "L298N IN1-IN4", "target": "Arduino D4-D7", "pin": "Digital Out", "purpose": "Execute motion commands"},
            {"source": "Piezo Buzzer", "target": "Arduino D3", "pin": "PWM", "purpose": "Audio ack beep"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <SoftwareSerial.h>
SoftwareSerial voiceBT(10, 11);

const int IN1 = 4, IN2 = 5, IN3 = 6, IN4 = 7, BUZZ = 3;
String cmd = "";

void drive(int a, int b, int c, int d) {
  digitalWrite(IN1, a); digitalWrite(IN2, b);
  digitalWrite(IN3, c); digitalWrite(IN4, d);
}

void setup() {
  voiceBT.begin(9600);
  for (int p : {IN1, IN2, IN3, IN4, BUZZ}) pinMode(p, OUTPUT);
}

void loop() {
  while (voiceBT.available()) {
    char c = tolower(voiceBT.read());
    if (c == '\\n' || c == '#') break;
    cmd += c;
    delay(5);
  }
  if (cmd.length() > 0) {
    tone(BUZZ, 1800, 60);
    if (cmd.indexOf("forward") >= 0) drive(1, 0, 1, 0);
    else if (cmd.indexOf("back") >= 0) drive(0, 1, 0, 1);
    else if (cmd.indexOf("left") >= 0) { drive(0, 1, 1, 0); delay(450); drive(0, 0, 0, 0); }
    else if (cmd.indexOf("right") >= 0) { drive(1, 0, 0, 1); delay(450); drive(0, 0, 0, 0); }
    else if (cmd.indexOf("stop") >= 0) drive(0, 0, 0, 0);
    cmd = "";
  }
}""",
        "applications": [
            "Assistive mobility wheelchairs and smart home helpers",
            "Hands-free laboratory tool carrier for technicians",
            "Human-Robot Interaction (HRI) voice interface studies",
            "Educational NLP-to-embedded-control projects",
        ],
        "advantages": [
            "Intuitive natural-language control with zero joystick training",
            "Low hardware cost using standard Bluetooth or Wi-Fi links",
            "Ultrasonic safety guard prevents accidental wall collisions",
        ],
        "limitations": [
            "Background noise degrades speech-to-text accuracy",
            "Cloud speech recognition adds 0.5–1.5s latency compared to offline modules",
            "Accent variation can require synonym keyword matching",
        ],
        "team_name": "Team VoxBot (Demo)",
        "university": "CS & Robotics Society (Demo)",
        "members": ["Hammad Raza", "Iqra Naveed"],
        "image_url": "/assets/images/projects/voice-controlled-robot.svg",
        "gallery_images": ["/assets/images/projects/voice-controlled-robot.svg", "/assets/images/robot-obstacle-2.svg"],
        "demo_video_url": "demo-simulation://voice-robot",
    },
    {
        "title": "Gesture Controlled Robot",
        "short_description": "Wearable glove-controlled rover using an MPU6050 6-axis IMU and nRF24L01 wireless link to steer via hand tilt.",
        "description": "A wireless hand-gesture controlled robot built with two communicating nodes: a wearable glove transmitter housing an Arduino Nano + MPU6050 accelerometer/gyroscope + nRF24L01 radio, and a 4WD rover receiver that translates pitch and roll hand tilts into smooth forward, reverse, and turning speeds.",
        "categories": ["Arduino Projects", "IoT Projects"],
        "difficulty_level": "Intermediate",
        "estimated_budget_pkr": 10800,
        "popularity_score": 90,
        "favorites_count": 34,
        "ai_technology": "IMU Pitch/Roll Tilt Estimation & 2.4GHz RF Telemetry",
        "objectives": [
            "Sample 3-axis acceleration from an MPU6050 IMU over I2C with complementary filtering.",
            "Transmit low-latency 2.4GHz RF packets using nRF24L01 transceivers.",
            "Map hand pitch/roll angles with a deadzone band to avoid unintentional drift.",
            "Operate both wearable glove and mobile rover cleanly on portable batteries.",
        ],
        "required_components": [
            {"name": "Arduino Nano + Arduino Uno", "quantity": "2x", "notes": "Glove TX (Nano) & Rover RX (Uno)"},
            {"name": "MPU6050 6-Axis Accelerometer/Gyro", "quantity": "1x", "notes": "Reads hand pitch & roll tilt"},
            {"name": "nRF24L01 2.4GHz RF Transceivers", "quantity": "2x", "notes": "50m+ low-latency wireless link"},
            {"name": "L298N Motor Driver + 4WD Chassis", "quantity": "1x", "notes": "Receiver drive platform"},
            {"name": "10uF Capacitors + 3.3V AMS1117 Adapters", "quantity": "2x", "notes": "Stabilize nRF24L01 RF bursts"},
            {"name": "9V + 7.4V Li-ion Batteries", "quantity": "2x", "notes": "Glove & rover power"},
        ],
        "working_principle": "Tilting the hand forward pitches the MPU6050 along the X-axis; tilting left/right rolls along Y. The glove Arduino Nano packages quantized (vx, vy) bytes into an nRF24L01 RF packet every 40ms. The rover receives the packet and drives the left/right motors accordingly, halting immediately if RF link times out.",
        "construction_steps": [
            {"step": 1, "title": "Assemble Wearable Glove Transmitter", "description": "Mount Arduino Nano, MPU6050, and nRF24L01 onto a compact perfboard stitched onto a glove."},
            {"step": 2, "title": "Add 10uF Decoupling Across nRF24L01", "description": "Solder a 10uF electrolytic capacitor directly across VCC/GND of each nRF24L01 to prevent packet drops."},
            {"step": 3, "title": "Build 4WD Receiver Rover", "description": "Connect the second nRF24L01 via SPI (D10-D13) and L298N motor driver to the receiver Arduino."},
            {"step": 4, "title": "Calibrate Neutral Hand Deadzone", "description": "Set +/- 15 degrees around flat hand posture as 'STOP' so natural tremor doesn't move the bot."},
            {"step": 5, "title": "Verify RF Failsafe Timeout", "description": "Power off the glove while moving and confirm the rover brakes within 300ms."},
        ],
        "circuit_explanation": "Both nRF24L01 modules communicate over hardware SPI (MOSI D11, MISO D12, SCK D13, CE D7, CSN D8) powered strictly by 3.3V. MPU6050 connects to the transmitter Nano via I2C (A4 SDA, A5 SCL).",
        "circuit_connections": [
            {"source": "MPU6050 SDA / SCL", "target": "Glove Nano A4 / A5", "pin": "I2C", "purpose": "Read hand pitch & roll angles"},
            {"source": "nRF24L01 SPI", "target": "Arduino D11-D13, D7, D8", "pin": "SPI + CE/CSN", "purpose": "2.4GHz packet TX/RX"},
            {"source": "Receiver L298N", "target": "Rover Uno D2-D5", "pin": "Digital Out", "purpose": "Execute directional motion"},
        ],
        "code_language": "Arduino C++",
        "source_code": """// Glove Transmitter Node (Arduino Nano + MPU6050 + nRF24L01)
#include <Wire.h>
#include <SPI.h>
#include <RF24.h>

RF24 radio(7, 8);
const byte addr[6] = "GLV01";

void setup() {
  Wire.begin();
  Wire.beginTransmission(0x68); Wire.write(0x6B); Wire.write(0); Wire.endTransmission(true);
  radio.begin();
  radio.openWritingPipe(addr);
  radio.setPALevel(RF24_PA_LOW);
  radio.stopListening();
}

void loop() {
  Wire.beginTransmission(0x68); Wire.write(0x3B); Wire.endTransmission(false);
  Wire.requestFrom(0x68, 4, true);
  int16_t ax = (Wire.read() << 8) | Wire.read();
  int16_t ay = (Wire.read() << 8) | Wire.read();

  char cmd = 'S';
  if (ax > 6500) cmd = 'F';
  else if (ax < -6500) cmd = 'B';
  else if (ay > 6500) cmd = 'R';
  else if (ay < -6500) cmd = 'L';

  radio.write(&cmd, sizeof(cmd));
  delay(45);
}""",
        "applications": [
            "Intuitive teleoperation for bomb disposal and hazardous inspection bots",
            "Rehabilitation and wearable human-machine interface research",
            "Industrial crane and assistive wheelchair gesture controllers",
            "University embedded RF communication demonstrations",
        ],
        "advantages": [
            "Natural single-hand control without looking down at buttons",
            "Longer range and lower latency than standard Bluetooth",
            "Built-in RF timeout prevents runaway rovers",
        ],
        "limitations": [
            "Requires wearing the transmitter glove",
            "nRF24L01 is sensitive to noisy 3.3V power rails without capacitors",
            "Fatigue during prolonged wrist-tilted operation",
        ],
        "team_name": "Team KineGlove (Demo)",
        "university": "Mechatronics & AI Lab (Demo)",
        "members": ["Abdullah Zafar", "Maham Tariq"],
        "image_url": "/assets/images/projects/gesture-controlled-robot.svg",
        "gallery_images": ["/assets/images/projects/gesture-controlled-robot.svg", "/assets/images/robot-obstacle-2.svg"],
        "demo_video_url": "demo-simulation://gesture-robot",
    },
    {
        "title": "Human Following Robot",
        "short_description": "Autonomous companion luggage/cart follower combining dual IR flank sensors with central ultrasonic ranging.",
        "description": "A smart personal-carrier rover that locks onto and follows a walking person at a safe 45cm–90cm distance. Using a front-mounted HC-SR04 ultrasonic sensor flanked by two directional IR proximity sensors on a servo-stabilized bracket, it tracks left/right turns and stops smoothly when the user halts.",
        "categories": ["Arduino Projects", "AI & Machine Learning"],
        "difficulty_level": "Beginner",
        "estimated_budget_pkr": 7900,
        "popularity_score": 88,
        "favorites_count": 28,
        "ai_technology": "Sensor-Fusion Target Locking & Proportional Distance Maintenance",
        "objectives": [
            "Maintain a consistent 50cm–90cm following gap behind a moving person.",
            "Track lateral turns using left and right flank IR proximity sensors.",
            "Stop immediately if the target comes closer than 30cm or exits range.",
            "Support smooth acceleration via PWM motor speed control.",
        ],
        "required_components": [
            {"name": "Arduino Uno R3", "quantity": "1x", "notes": "Target tracking controller"},
            {"name": "HC-SR04 Ultrasonic Sensor", "quantity": "1x", "notes": "Center distance lock (15–120cm)"},
            {"name": "IR Obstacle Proximity Sensors", "quantity": "2x", "notes": "Left & right lateral tracking"},
            {"name": "L298N Motor Driver + 4WD Chassis", "quantity": "1x", "notes": "Companion carrier base"},
            {"name": "SG90 Servo (Optional Scan)", "quantity": "1x", "notes": "Sensor head mount"},
            {"name": "7.4V Li-ion Battery Pack", "quantity": "1x", "notes": "Portable drive power"},
        ],
        "working_principle": "The center HC-SR04 measures distance to the user's legs. If distance is between 40cm and 110cm and both flank IR sensors are clear, the rover drives forward. If the left IR triggers (user stepped left), it pivots left; if right IR triggers, it pivots right; if distance < 35cm, it stops.",
        "construction_steps": [
            {"step": 1, "title": "Assemble 4WD Companion Chassis", "description": "Build the 4WD base and mount an upper cargo tray for carrying small lab supplies."},
            {"step": 2, "title": "Mount Sensor Array at Shin Height", "description": "Place HC-SR04 centered at the front nose and angle two IR sensors 25 degrees outward on each side."},
            {"step": 3, "title": "Tune IR Potentiometers", "description": "Adjust the blue trimpots on both IR sensors so they trigger reliably at 35–45cm."},
            {"step": 4, "title": "Wire L298N PWM & Sensors", "description": "Connect ENA/ENB to D5/D6, IR sensors to D2/D3, and HC-SR04 to D10/D11."},
            {"step": 5, "title": "Test Walking & Sharp Turn Tracking", "description": "Walk at normal pace in front of the robot and verify smooth stopping and cornering."},
        ],
        "circuit_explanation": "Two digital IR sensors feed interrupts/digital inputs D2 and D3 while HC-SR04 uses D10/D11. L298N PWM pins D5/D6 scale rover speed proportionally to distance so it catches up smoothly without jerking.",
        "circuit_connections": [
            {"source": "Left / Right IR Sensors", "target": "Arduino D2 / D3", "pin": "Digital In", "purpose": "Detect lateral person shift"},
            {"source": "HC-SR04 Trig / Echo", "target": "Arduino D10 / D11", "pin": "Digital", "purpose": "Maintain 45–90cm gap"},
            {"source": "L298N ENA/B & IN1-4", "target": "Arduino D5-D6, D4,D7-D9", "pin": "PWM + Out", "purpose": "Proportional follow drive"},
        ],
        "code_language": "Arduino C++",
        "source_code": """const int IR_L = 2, IR_R = 3, TRIG = 10, ECHO = 11;
const int ENA = 5, ENB = 6, IN1 = 4, IN2 = 7, IN3 = 8, IN4 = 9;

long getDistCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long d = pulseIn(ECHO, HIGH, 20000);
  return d == 0 ? 300 : d * 0.034 / 2;
}

void setDrive(int spd, int a, int b, int c, int d) {
  analogWrite(ENA, spd); analogWrite(ENB, spd);
  digitalWrite(IN1, a); digitalWrite(IN2, b);
  digitalWrite(IN3, c); digitalWrite(IN4, d);
}

void setup() {
  pinMode(IR_L, INPUT); pinMode(IR_R, INPUT);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  for (int p : {ENA, ENB, IN1, IN2, IN3, IN4}) pinMode(p, OUTPUT);
}

void loop() {
  long dist = getDistCm();
  bool leftSeen = (digitalRead(IR_L) == LOW);
  bool rightSeen = (digitalRead(IR_R) == LOW);

  if (leftSeen && !rightSeen) setDrive(170, 0, 1, 1, 0);
  else if (rightSeen && !leftSeen) setDrive(170, 1, 0, 0, 1);
  else if (dist >= 38 && dist <= 105) setDrive(map(dist, 38, 105, 130, 220), 1, 0, 1, 0);
  else setDrive(0, 0, 0, 0, 0);
  delay(45);
}""",
        "applications": [
            "Autonomous airport luggage and grocery cart assistants",
            "Hospital nursing equipment caddies",
            "Warehouse order-picking follower carts",
            "Senior-citizen personal load-carrying robots",
        ],
        "advantages": [
            "Zero wearable tags or smartphone required for tracking",
            "Fast local sensor loop responds immediately to stops",
            "Proportional speed scaling avoids bumping into heels",
        ],
        "limitations": [
            "Cannot distinguish target user from another passerby crossing between them",
            "IR sensors lose range in harsh outdoor sunlight",
            "Needs UWB or camera Re-ID for crowded public malls",
        ],
        "team_name": "Team FollowMe (Demo)",
        "university": "Robotics & Automation Wing (Demo)",
        "members": ["Shahzaib Khan", "Areeba Tariq"],
        "image_url": "/assets/images/projects/human-following-robot.svg",
        "gallery_images": ["/assets/images/projects/human-following-robot.svg", "/assets/images/robot-obstacle-1.jpg"],
        "demo_video_url": "demo-simulation://human-following",
    },
    {
        "title": "Mini Sumo Robot",
        "short_description": "Competition 500g-class autonomous sumo fighter with angled steel plow, line-edge IR sensors, and twin opponent sonars.",
        "description": "A high-torque autonomous Mini Sumo competition robot engineered to locate opponents on a black Dohyo ring and push them out while avoiding the white boundary border. Built with high-torque 12V N20/gear motors, silicone grip tires, front boundary IR sensors, and twin ultrasonic/Sharp IR target sensors.",
        "categories": ["Arduino Projects", "Industrial Robotics"],
        "difficulty_level": "Intermediate",
        "estimated_budget_pkr": 11500,
        "popularity_score": 89,
        "favorites_count": 31,
        "ai_technology": "Competitive Attack State-Machine & Edge-Reflex Survival",
        "objectives": [
            "Conform to standard 10cm x 10cm / 500g Mini Sumo competition footprint.",
            "Detect the white Dohyo ring edge within 10ms to prevent self-ring-out.",
            "Locate opponent robots rapidly via dual front-angled distance sensors.",
            "Maximize pushing torque with high-friction tires and low-angle steel wedge.",
        ],
        "required_components": [
            {"name": "Arduino Nano", "quantity": "1x", "notes": "Compact high-speed attack logic"},
            {"name": "2x High-Torque N20 / 25GA Gear Motors", "quantity": "2x", "notes": "High stall torque push drive"},
            {"name": "TB6612FNG Dual Motor Driver", "quantity": "1x", "notes": "Compact high-current H-bridge"},
            {"name": "TCRT5000 Edge Line Sensors", "quantity": "2x", "notes": "Detect white Dohyo border"},
            {"name": "HC-SR04 / Sharp GP2Y0A21 Sensors", "quantity": "2x", "notes": "Track opponent position"},
            {"name": "Steel Wedge Chassis + 2S LiPo", "quantity": "1x", "notes": "Low center of gravity plow"},
        ],
        "working_principle": "After a mandatory 5-second competition startup delay, the Mini Sumo spins in a tight search pattern. As soon as either front sensor detects an object within 45cm, both motors surge at 100% PWM forward. If either bottom TCRT5000 sensor sees the white ring edge, an immediate reverse-and-spin reflex overrides attack mode.",
        "construction_steps": [
            {"step": 1, "title": "Fabricate Low-Profile Plow Blade", "description": "Bend a thin 1mm galvanized steel/aluminum front wedge flush to 1mm off the floor to scoop under rivals."},
            {"step": 2, "title": "Mount High-Grip Silicone Wheels", "description": "Attach wide silicone tires directly to motor shafts and add brass/steel ballast near the 500g limit."},
            {"step": 3, "title": "Install Bottom TCRT5000 Edge Sensors", "description": "Position two downward-facing IR sensors at the front-left and front-right corners under the wedge."},
            {"step": 4, "title": "Mount Dual Opponent Sensors", "description": "Place twin ultrasonic or Sharp IR sensors angled slightly inward at the front face."},
            {"step": 5, "title": "Test 5-Second Delay & Edge Reflex", "description": "Verify regulatory 5s wait and rapid reverse-escape on white tape borders."},
        ],
        "circuit_explanation": "Arduino Nano minimizes footprint while driving TB6612FNG over PWM pins D5/D6 and reading edge sensors on D2/D3 (hardware interrupts for instant edge-survival override).",
        "circuit_connections": [
            {"source": "TCRT5000 Left / Right", "target": "Arduino Nano D2 / D3", "pin": "Edge Detect", "purpose": "Prevent ring-out on white border"},
            {"source": "Opponent Sonar", "target": "Arduino Nano D10 / D11", "pin": "Digital", "purpose": "Lock onto rival within 45cm"},
            {"source": "TB6612FNG Drive", "target": "Arduino Nano D5-D9", "pin": "PWM + Dir", "purpose": "Full-torque ramming & spin"},
        ],
        "code_language": "Arduino C++",
        "source_code": """const int EDGE_L = 2, EDGE_R = 3, TRIG = 10, ECHO = 11;
const int PWMA = 5, AIN1 = 7, AIN2 = 8, PWMB = 6, BIN1 = 9, BIN2 = 12;

void motors(int l, int r) {
  digitalWrite(AIN1, l >= 0); digitalWrite(AIN2, l < 0);
  digitalWrite(BIN1, r >= 0); digitalWrite(BIN2, r < 0);
  analogWrite(PWMA, abs(l)); analogWrite(PWMB, abs(r));
}

long scanOpponentCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long d = pulseIn(ECHO, HIGH, 12000);
  return d == 0 ? 100 : d * 0.034 / 2;
}

void setup() {
  pinMode(EDGE_L, INPUT); pinMode(EDGE_R, INPUT);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  for (int p : {PWMA, AIN1, AIN2, PWMB, BIN1, BIN2}) pinMode(p, OUTPUT);
  delay(5000); // Mandatory 5-second competition rule delay
}

void loop() {
  if (digitalRead(EDGE_L) == LOW || digitalRead(EDGE_R) == LOW) {
    motors(-240, -240); delay(280);
    motors(-220, 220);  delay(240);
    return;
  }
  if (scanOpponentCm() < 45) motors(255, 255); // Full-power ram
  else motors(165, -165); // Spin search
}""",
        "applications": [
            "National & international university SumoBot tournaments",
            "High-speed reactive control & hardware interrupt benchmarking",
            "Traction, torque, and mechanical wedge optimization studies",
            "Autonomous pursuit-evasion algorithm testing",
        ],
        "advantages": [
            "Ultra-fast edge interrupt stops ring-outs reliably",
            "Compact 10x10cm footprint delivers agile spin-to-ram speed",
            "Rugged chassis withstands repeated head-on collisions",
        ],
        "limitations": [
            "High stall currents drain small 2S batteries quickly",
            "Glossy ring surfaces can skew IR edge calibration",
            "Purpose-built for arena combat rather than general utility",
        ],
        "team_name": "Team IronDohyo (Demo)",
        "university": "Electrical Engineering Dept (Demo)",
        "members": ["Omer Farooq", "Daniyal Sheikh"],
        "image_url": "/assets/images/projects/mini-sumo-robot.svg",
        "gallery_images": ["/assets/images/projects/mini-sumo-robot.svg", "/assets/images/robot-line-2.svg"],
        "demo_video_url": "demo-simulation://mini-sumo",
    },
    {
        "title": "Solar Tracking Robot",
        "short_description": "Dual-axis sun-tracking solar array with 4-quadrant LDR bridge and INA219 real-time power efficiency telemetry.",
        "description": "A dual-axis azimuth-elevation solar tracker that continuously aligns a photovoltaic panel perpendicular to incoming sunlight. Using four corner LDR photoresistors separated by a shadow cross-baffle and two geared servos, it harvests up to 32% more energy than fixed-tilt panels while logging voltage and current via INA219.",
        "categories": ["Arduino Projects", "IoT Projects"],
        "difficulty_level": "Beginner",
        "estimated_budget_pkr": 6900,
        "popularity_score": 86,
        "favorites_count": 27,
        "ai_technology": "4-Quadrant Differential Photometric Feedback Control",
        "objectives": [
            "Sense sun azimuth and elevation offset using a 4-LDR shadow-baffle bridge.",
            "Drive pan and tilt axes smoothly with hysteresis deadbands to avoid servo hunting.",
            "Measure real-time panel voltage, current, and wattage gain.",
            "Auto-park panel horizontally during low-light night conditions.",
        ],
        "required_components": [
            {"name": "Arduino Uno R3", "quantity": "1x", "notes": "4-channel ADC tracker logic"},
            {"name": "4x LDR Photoresistors + 10k Resistors", "quantity": "4x", "notes": "Top-L, Top-R, Bot-L, Bot-R bridge"},
            {"name": "2x MG995 / SG90 Servos (Pan-Tilt)", "quantity": "2x", "notes": "Azimuth & elevation actuation"},
            {"name": "6V 3W Mini Solar Panel", "quantity": "1x", "notes": "Photovoltaic collector"},
            {"name": "INA219 I2C Current/Power Sensor", "quantity": "1x", "notes": "Logs mW power harvest"},
            {"name": "3D/Acrylic Cross-Baffle & Gimbal", "quantity": "1x", "notes": "Directional shadow divider"},
        ],
        "working_principle": "Four LDR voltage dividers feed analog pins A0–A3. Comparing average Top vs Bottom LDRs drives elevation tilt; comparing Left vs Right drives azimuth pan. A +/- 25 ADC deadband keeps servos stationary once aligned, conserving actuator power.",
        "construction_steps": [
            {"step": 1, "title": "Assemble Pan-Tilt Gimbal", "description": "Mount the azimuth base servo vertically and attach the elevation tilt servo bracket."},
            {"step": 2, "title": "Build 4-Quadrant LDR Shadow Cross", "description": "Place four LDRs in the four quadrants of an opaque '+' baffle so angled light casts clear shadows."},
            {"step": 3, "title": "Mount Solar Panel & INA219", "description": "Attach the solar panel above the tilt bracket and wire its output through the INA219 shunt sensor."},
            {"step": 4, "title": "Wire 10k Voltage Dividers to A0-A3", "description": "Connect each LDR + 10k resistor midpoint to A0 (TL), A1 (TR), A2 (BL), A3 (BR)."},
            {"step": 5, "title": "Test Tracking with Flashlight & Sunlight", "description": "Sweep a light source across the arc and watch pan/tilt smoothly center on the beam."},
        ],
        "circuit_explanation": "LDR dividers connect to A0–A3, pan/tilt servos use D9/D10, and the optional INA219 telemetry sensor connects over I2C (A4/A5).",
        "circuit_connections": [
            {"source": "4x LDR Dividers", "target": "Arduino A0-A3", "pin": "Analog In", "purpose": "Quadrant light intensity"},
            {"source": "Pan / Tilt Servos", "target": "Arduino D9 / D10", "pin": "PWM", "purpose": "Align solar panel to sun"},
            {"source": "INA219 SDA / SCL", "target": "Arduino A4 / A5", "pin": "I2C", "purpose": "Measure solar mW output"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <Servo.h>
Servo panS, tiltS;

int panPos = 90, tiltPos = 90;
const int DEADBAND = 28;

void setup() {
  panS.attach(9); tiltS.attach(10);
  panS.write(panPos); tiltS.write(tiltPos);
}

void loop() {
  int tl = analogRead(A0), tr = analogRead(A1);
  int bl = analogRead(A2), br = analogRead(A3);

  int avgTop = (tl + tr) / 2, avgBot = (bl + br) / 2;
  int avgLeft = (tl + bl) / 2, avgRight = (tr + br) / 2;

  if (abs(avgTop - avgBot) > DEADBAND) {
    tiltPos += (avgTop > avgBot) ? 1 : -1;
    tiltPos = constrain(tiltPos, 20, 160);
    tiltS.write(tiltPos);
  }
  if (abs(avgLeft - avgRight) > DEADBAND) {
    panPos += (avgLeft > avgRight) ? 1 : -1;
    panPos = constrain(panPos, 10, 170);
    panS.write(panPos);
  }
  delay(35);
}""",
        "applications": [
            "Off-grid agricultural water-pumping solar installations",
            "Autonomous solar-powered field weather & telemetry stations",
            "Renewable energy engineering labs and efficiency comparisons",
            "Smart microgrid power optimization demonstrators",
        ],
        "advantages": [
            "Boosts daily solar energy yield by 25–35% over fixed mounts",
            "Deadband hysteresis prevents unnecessary servo wear",
            "Simple analog bridge works without astronomical clocks",
        ],
        "limitations": [
            "Overcast diffused skies can trigger minor tracking drift",
            "Hobby servos cannot withstand high wind loads on large panels",
            "Requires weatherproof housing for permanent outdoor use",
        ],
        "team_name": "Team HelioTrack (Demo)",
        "university": "Renewable Energy & Robotics Lab (Demo)",
        "members": ["Hassan Raza", "Eman Tariq"],
        "image_url": "/assets/images/projects/solar-tracking-robot.svg",
        "gallery_images": ["/assets/images/projects/solar-tracking-robot.svg", "/assets/images/project-custom.svg"],
        "demo_video_url": "demo-simulation://solar-tracker",
    },
    {
        "title": "Smart Home Automation",
        "short_description": "ESP32 Wi-Fi IoT home automation hub with 4-channel relay appliance control, DHT22 climate sensing, and PIR security.",
        "description": "An end-to-end IoT Smart Home Automation controller built around an ESP32 web server and MQTT telemetry. Monitors room temperature, humidity, gas/smoke leaks (MQ-2), and PIR occupancy while automating fans, lighting, and security alerts through a local web dashboard.",
        "categories": ["ESP32 Projects", "IoT Projects"],
        "difficulty_level": "Beginner",
        "estimated_budget_pkr": 9200,
        "popularity_score": 92,
        "favorites_count": 37,
        "ai_technology": "Automated Rule-Based Climate & Occupancy IoT Orchestration",
        "objectives": [
            "Host a responsive ESP32 web/REST control dashboard over local Wi-Fi.",
            "Switch 4 appliance channels safely using opto-isolated relay modules.",
            "Automate fan/HVAC triggers from DHT22 temperature thresholds and PIR motion.",
            "Raise instant audible and dashboard alerts on MQ-2 gas/smoke detection.",
        ],
        "required_components": [
            {"name": "ESP32 DevKit V1", "quantity": "1x", "notes": "Dual-core Wi-Fi web server"},
            {"name": "4-Channel 5V Opto-Isolated Relay", "quantity": "1x", "notes": "Lights, fan, socket control"},
            {"name": "DHT22 Temp/Humidity + PIR Motion Sensor", "quantity": "1x", "notes": "Climate & presence triggers"},
            {"name": "MQ-2 Gas/Smoke Sensor", "quantity": "1x", "notes": "Safety leak detection"},
            {"name": "0.96\" OLED I2C Display (SSD1306)", "quantity": "1x", "notes": "Local IP & room status readout"},
            {"name": "5V 2A Regulated Power Supply", "quantity": "1x", "notes": "Relay & ESP32 power"},
        ],
        "working_principle": "The ESP32 connects to Wi-Fi and serves an HTTP API (`/toggle?ch=1`, `/status`) while sampling DHT22, PIR, and MQ-2 every 2 seconds. In Auto Mode, lights engage when PIR detects occupancy and fans activate above 28 C, while MQ-2 spikes sound the safety buzzer.",
        "construction_steps": [
            {"step": 1, "title": "Assemble Sensor & Relay Enclosure", "description": "Mount the 4-channel relay board, ESP32, and SSD1306 OLED inside a ventilated demo house box."},
            {"step": 2, "title": "Isolate Relay Power Rail", "description": "Remove the JD-VCC jumper if driving high loads and supply clean 5V to the relay coil rail."},
            {"step": 3, "title": "Wire DHT22, PIR & MQ-2 Sensors", "description": "Connect DHT22 to GPIO4, PIR OUT to GPIO27, and MQ-2 analog out to ADC1 GPIO34."},
            {"step": 4, "title": "Flash ESP32 Async Web Server", "description": "Configure Wi-Fi SSID/password and verify the local IP shown on the OLED display."},
            {"step": 5, "title": "Verify Manual & Auto Rules", "description": "Toggle demo LEDs/12V bulbs from browser and test PIR + temperature auto-switching."},
        ],
        "circuit_explanation": "Opto-isolated relays prevent high-voltage transients from reaching the ESP32 GPIOs (16, 17, 18, 19). Note: for academic safety, demonstrate loads with 12V DC lamps/fans instead of exposed 220V mains.",
        "circuit_connections": [
            {"source": "ESP32 GPIO 16-19", "target": "4-Ch Relay IN1-IN4", "pin": "Digital Out", "purpose": "Switch lights, fan, alarm"},
            {"source": "DHT22 / PIR", "target": "ESP32 GPIO 4 / 27", "pin": "Digital In", "purpose": "Read climate & room occupancy"},
            {"source": "MQ-2 Analog Out", "target": "ESP32 GPIO 34", "pin": "ADC1", "purpose": "Detect LPG/smoke concentration"},
            {"source": "OLED SSD1306", "target": "ESP32 GPIO 21 / 22", "pin": "I2C", "purpose": "Show IP & live telemetry"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <WiFi.h>
#include <WebServer.h>
#include <DHT.h>

const char* SSID = "RoboMart_Lab";
const char* PASS = "demo1234";
WebServer server(80);
DHT dht(4, DHT22);

const int RELAY_LIGHT = 16, RELAY_FAN = 17, PIR_PIN = 27, MQ2_PIN = 34;
bool autoMode = true;

void handleStatus() {
  String json = "{\\"temp\\":" + String(dht.readTemperature(), 1) +
                ",\\"pir\\":" + String(digitalRead(PIR_PIN)) +
                ",\\"gas\\":" + String(analogRead(MQ2_PIN)) + "}";
  server.send(200, "application/json", json);
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_LIGHT, OUTPUT); pinMode(RELAY_FAN, OUTPUT); pinMode(PIR_PIN, INPUT);
  digitalWrite(RELAY_LIGHT, HIGH); digitalWrite(RELAY_FAN, HIGH);
  dht.begin();
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  server.on("/status", handleStatus);
  server.begin();
}

void loop() {
  server.handleClient();
  if (autoMode) {
    digitalWrite(RELAY_LIGHT, digitalRead(PIR_PIN) ? LOW : HIGH);
    digitalWrite(RELAY_FAN, dht.readTemperature() > 28.0 ? LOW : HIGH);
  }
}""",
        "applications": [
            "Energy-efficient smart dormitories and university classrooms",
            "Kitchen LPG/smoke safety monitoring and auto-ventilation",
            "Elderly assisted-living automated lighting and climate control",
            "IoT edge-gateway prototyping labs",
        ],
        "advantages": [
            "Dual manual + autonomous rule operation",
            "Local Wi-Fi server works even without external internet",
            "Low standby power draw with real-time OLED readout",
        ],
        "limitations": [
            "MQ-2 requires a 20-second heater warm-up before stable readings",
            "Local-only HTTP requires VPN or MQTT broker for remote access outside LAN",
            "220V mains wiring requires certified electrician enclosure for real deployment",
        ],
        "team_name": "Team DomoIQ (Demo)",
        "university": "IoT & Embedded Systems Lab (Demo)",
        "members": ["Umer Hayat", "Sana Tariq"],
        "image_url": "/assets/images/projects/smart-home-automation.svg",
        "gallery_images": ["/assets/images/projects/smart-home-automation.svg", "/assets/images/comp-esp32.svg"],
        "demo_video_url": "demo-simulation://smart-home",
    },
    {
        "title": "AI Face Recognition Security System",
        "short_description": "Computer-vision smart door lock using Raspberry Pi / ESP32-CAM facial embeddings, solenoid latch, and audit logging.",
        "description": "A biometric AI access-control security system that authenticates authorized personnel in real time via facial recognition. Combining OpenCV + face_recognition (128-D dlib embeddings) with an electromagnetic solenoid lock, OLED status display, and intruder snapshot logging.",
        "categories": ["AI & Machine Learning", "Computer Vision", "IoT Projects", "ESP32 Projects"],
        "difficulty_level": "Advanced",
        "estimated_budget_pkr": 26500,
        "popularity_score": 96,
        "favorites_count": 45,
        "ai_technology": "128-D Deep Metric Face Embeddings & Real-Time Liveness Check",
        "objectives": [
            "Detect and align faces in live webcam/ESP32-CAM video frames at >= 10 FPS.",
            "Match 128-dimensional facial embeddings against enrolled student profiles.",
            "Actuate a 12V solenoid door latch via MOSFET/relay upon verified identity.",
            "Capture timestamped snapshots of unrecognized visitors for security audit.",
        ],
        "required_components": [
            {"name": "Raspberry Pi 4 (4GB) + Pi Camera / Webcam", "quantity": "1x", "notes": "Runs face embedding inference"},
            {"name": "12V Solenoid Door Lock", "quantity": "1x", "notes": "Electromechanical deadbolt"},
            {"name": "1-Channel 5V Relay + 1N4007 Flyback Diode", "quantity": "1x", "notes": "Drives 12V solenoid safely"},
            {"name": "0.96\" OLED Display + Buzzer", "quantity": "1x", "notes": "Access granted/denied feedback"},
            {"name": "Pushbutton Doorbell Trigger", "quantity": "1x", "notes": "Wakes recognition pipeline"},
            {"name": "12V 2A DC Power Adapter", "quantity": "1x", "notes": "Powers solenoid lock"},
        ],
        "working_principle": "When a visitor presses the scan button or enters the frame, the Raspberry Pi detects faces via HOG/Haar cascade, computes 128-D facial encodings, and computes Euclidean distance against stored encodings. Matches under distance 0.48 trigger GPIO17 to unlock the 12V solenoid for 5 seconds; mismatches sound a short alert and log the frame.",
        "construction_steps": [
            {"step": 1, "title": "Enroll Authorized Face Encodings", "description": "Capture 5–10 well-lit photos per user and serialize their 128-D embeddings into `encodings.pickle`."},
            {"step": 2, "title": "Wire 12V Solenoid with Flyback Diode", "description": "Place a 1N4007 diode reverse-biased across the solenoid coil terminals to absorb inductive kickback."},
            {"step": 3, "title": "Connect Relay to Raspberry Pi GPIO17", "description": "Drive the opto-isolated relay from Pi 5V/GPIO17 with common ground."},
            {"step": 4, "title": "Install Camera & Status LEDs at Door Frame", "description": "Mount the camera at eye level with green/red indicator LEDs and OLED welcome prompt."},
            {"step": 5, "title": "Test Recognition Threshold & Spoof Guard", "description": "Verify authorized unlock speed and ensure unknown faces remain locked and logged."},
        ],
        "circuit_explanation": "Raspberry Pi GPIO17 switches the 5V relay module which completes the 12V 2A circuit to the solenoid lock. The 1N4007 flyback diode protects the relay contacts and Pi power rail from inductive voltage spikes when the lock releases.",
        "circuit_connections": [
            {"source": "Pi Camera / USB Cam", "target": "Raspberry Pi CSI / USB", "pin": "Video", "purpose": "Capture visitor face stream"},
            {"source": "Raspberry Pi GPIO 17", "target": "5V Relay IN", "pin": "Digital Out", "purpose": "Unlock 12V solenoid for 5s"},
            {"source": "12V PSU + 1N4007", "target": "Solenoid Lock", "pin": "12V Switched", "purpose": "Actuate deadbolt"},
            {"source": "Raspberry Pi GPIO 27", "target": "Buzzer / Status LED", "pin": "Digital Out", "purpose": "Granted / denied feedback"},
        ],
        "code_language": "Python",
        "source_code": """import cv2
import face_recognition
import pickle, time

with open("encodings.pickle", "rb") as f:
    db = pickle.load(f)

cap = cv2.VideoCapture(0)
UNLOCK_THRESHOLD = 0.48

while True:
    ret, frame = cap.read()
    if not ret:
        break
    rgb = cv2.cvtColor(cv2.resize(frame, (0, 0), fx=0.5, fy=0.5), cv2.COLOR_BGR2RGB)
    boxes = face_recognition.face_locations(rgb, model="hog")
    encodings = face_recognition.face_encodings(rgb, boxes)

    for enc in encodings:
        distances = face_recognition.face_distance(db["encodings"], enc)
        best_idx = distances.argmin()
        if distances[best_idx] < UNLOCK_THRESHOLD:
            print(f"ACCESS GRANTED: {db['names'][best_idx]} (dist={distances[best_idx]:.2f})")
            # GPIO.output(RELAY_PIN, GPIO.LOW); time.sleep(5)
        else:
            print("ACCESS DENIED: Unknown visitor logged.")
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break
cap.release()""",
        "applications": [
            "University research lab and server-room biometric access",
            "Smart residential front-door security with visitor logs",
            "Automated classroom & lab attendance verification",
            "Contactless office turnstile authentication",
        ],
        "advantages": [
            "Contactless authentication without RFID cards or keys to lose",
            "Local edge inference keeps biometric embeddings private",
            "Automatic intruder photo logging strengthens audit trails",
        ],
        "limitations": [
            "Requires blink/depth check to defeat high-res printed photo spoofing",
            "Extreme backlighting or pitch darkness reduces accuracy without IR illumination",
            "Higher compute requirement than simple keypad/RFID locks",
        ],
        "team_name": "Team FaceGuard AI (Demo)",
        "university": "Department of Artificial Intelligence (Demo)",
        "members": ["Rayyan Qureshi", "Nadia Karim", "Ahsan Ali"],
        "image_url": "/assets/images/projects/ai-face-recognition-security.svg",
        "gallery_images": ["/assets/images/projects/ai-face-recognition-security.svg", "/assets/images/project-ai-vision.svg"],
        "demo_video_url": "demo-simulation://face-security",
    },
    {
        "title": "Robotic Vacuum Cleaner",
        "short_description": "Autonomous floor-cleaning rover with brushless blower suction turbine, dual side sweeper brushes, and cliff-drop IR sensors.",
        "description": "A compact autonomous floor-cleaning robot featuring a high-speed centrifugal suction blower, counter-rotating side sweeper brushes, 3-point ultrasonic obstacle avoidance, and downward-facing IR cliff sensors to prevent falling down stairs.",
        "categories": ["Arduino Projects", "Industrial Robotics"],
        "difficulty_level": "Intermediate",
        "estimated_budget_pkr": 16200,
        "popularity_score": 91,
        "favorites_count": 35,
        "ai_technology": "Spiral + Wall-Follow Coverage Heuristic & Cliff-Drop Reflex",
        "objectives": [
            "Generate strong floor dust pickup using a 12V high-RPM turbine blower and HEPA mesh.",
            "Prevent staircase falls using downward-facing IR cliff-drop detection.",
            "Maximize room floor coverage using alternating spiral and random-bounce patterns.",
            "Detect front furniture impacts via micro-limit bumper switches and sonar.",
        ],
        "required_components": [
            {"name": "Arduino Uno R3", "quantity": "1x", "notes": "Coverage & cliff-safety controller"},
            {"name": "12V Centrifugal Vacuum Blower Fan", "quantity": "1x", "notes": "Suction into removable dust bin"},
            {"name": "2x Side Sweeper Motors + Brushes", "quantity": "2x", "notes": "Sweep corner dust inward"},
            {"name": "HC-SR04 Ultrasonic + 2x Bumper Switches", "quantity": "1x", "notes": "Furniture & wall detection"},
            {"name": "2x TCRT5000 Downward Cliff Sensors", "quantity": "2x", "notes": "Staircase drop-off protection"},
            {"name": "L298N + 3S LiPo Battery + Circular Chassis", "quantity": "1x", "notes": "Low-profile 22cm circular base"},
        ],
        "working_principle": "The rover runs an expanding coverage pattern while spinning its side brushes and 12V suction fan. When sonar or bumper switches detect a wall, it pivots at a pseudo-random 115–145 degree angle for thorough coverage. If either downward TCRT5000 sensor loses floor reflection (stair edge), it reverses immediately.",
        "construction_steps": [
            {"step": 1, "title": "Cut Low-Profile 22cm Circular Chassis", "description": "Use a circular acrylic/PVC base with a recessed slot for the removable dust chamber and HEPA filter."},
            {"step": 2, "title": "Mount Dual Sweeper Brushes & Intake Slot", "description": "Angle two small DC brush motors at the front edge to funnel debris toward the central suction nozzle."},
            {"step": 3, "title": "Install Downward Cliff IR Sensors", "description": "Mount two TCRT5000 sensors 10mm above the floor ahead of the drive wheels."},
            {"step": 4, "title": "Wire 12V Vacuum Turbine via MOSFET/Relay", "description": "Drive the suction fan through an IRLZ44N MOSFET or relay so Arduino pins aren't overloaded."},
            {"step": 5, "title": "Test Coverage & Stair-Edge Stop", "description": "Verify the robot halts and reverses cleanly at table edges before floor trials."},
        ],
        "circuit_explanation": "Arduino drives wheel motors via L298N, reads front HC-SR04 + bumper microswitches, monitors downward TCRT5000 cliff sensors on D2/D3, and switches the 12V vacuum blower via a MOSFET on D12.",
        "circuit_connections": [
            {"source": "TCRT5000 Cliff L / R", "target": "Arduino D2 / D3", "pin": "Digital In", "purpose": "Halt before stair drop-offs"},
            {"source": "HC-SR04 + Bumper", "target": "Arduino D10 / D11 / A0", "pin": "Sonar/Switch", "purpose": "Furniture & wall avoidance"},
            {"source": "IRLZ44N MOSFET Gate", "target": "Arduino D12", "pin": "Digital Out", "purpose": "Toggle 12V suction turbine"},
            {"source": "L298N Wheel Drive", "target": "Arduino D4-D9", "pin": "PWM + Dir", "purpose": "Coverage navigation"},
        ],
        "code_language": "Arduino C++",
        "source_code": """const int CLIFF_L = 2, CLIFF_R = 3, VAC_MOSFET = 12;
const int TRIG = 10, ECHO = 11, IN1 = 4, IN2 = 5, IN3 = 6, IN4 = 7;

long frontGapCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long d = pulseIn(ECHO, HIGH, 20000);
  return d == 0 ? 200 : d * 0.034 / 2;
}

void moveBot(int a, int b, int c, int d) {
  digitalWrite(IN1, a); digitalWrite(IN2, b);
  digitalWrite(IN3, c); digitalWrite(IN4, d);
}

void setup() {
  pinMode(CLIFF_L, INPUT); pinMode(CLIFF_R, INPUT);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  for (int p : {VAC_MOSFET, IN1, IN2, IN3, IN4}) pinMode(p, OUTPUT);
  digitalWrite(VAC_MOSFET, HIGH); // Start suction turbine
}

void loop() {
  if (digitalRead(CLIFF_L) == HIGH || digitalRead(CLIFF_R) == HIGH) {
    moveBot(0, 1, 0, 1); delay(350);
    moveBot(1, 0, 0, 1); delay(520);
  } else if (frontGapCm() < 18) {
    moveBot(0, 1, 1, 0); delay(420);
  } else {
    moveBot(1, 0, 1, 0);
  }
  delay(40);
}""",
        "applications": [
            "Automated residential apartment & dorm floor dusting",
            "Hospital corridor dry-debris sweeping",
            "Autonomous coverage path-planning testbeds",
            "Consumer robotics product prototyping",
        ],
        "advantages": [
            "Autonomous scheduled cleaning with minimal human effort",
            "Cliff sensors safeguard multi-story homes",
            "Low 7cm height fits under beds and desks",
        ],
        "limitations": [
            "Small dust bin requires frequent emptying",
            "Random-bounce coverage is slower than LiDAR SLAM mapping",
            "Tangles on loose floor charging cables or deep shag carpets",
        ],
        "team_name": "Team SweepBot (Demo)",
        "university": "Mechatronics & AI Lab (Demo)",
        "members": ["Saad Iqbal", "Maha Ali"],
        "image_url": "/assets/images/projects/robotic-vacuum-cleaner.svg",
        "gallery_images": ["/assets/images/projects/robotic-vacuum-cleaner.svg", "/assets/images/robot-obstacle-1.jpg"],
        "demo_video_url": "demo-simulation://robotic-vacuum",
    },
    {
        "title": "Automatic Parking System",
        "short_description": "Smart IoT parking lot with IR slot occupancy detection, RFID/servo barrier gate, LCD slot counter, and ESP32 live web monitor.",
        "description": "An intelligent multi-slot Automatic Parking Management System combining Arduino/ESP32 entry-exit gating, per-bay IR occupancy sensors, an I2C 16x2 LCD available-slot signboard, and a real-time web dashboard showing free and occupied bays.",
        "categories": ["Arduino Projects", "ESP32 Projects", "IoT Projects"],
        "difficulty_level": "Beginner",
        "estimated_budget_pkr": 7600,
        "popularity_score": 87,
        "favorites_count": 29,
        "ai_technology": "Real-Time Bay Occupancy State Tracking & Automated Gate Control",
        "objectives": [
            "Detect vehicle presence accurately in 4+ individual parking slots.",
            "Control entry/exit boom barrier servo automatically only when slots are free.",
            "Display live available-slot count on a 16x2 I2C LCD at the entrance.",
            "Publish live slot occupancy JSON over ESP32 Wi-Fi for mobile viewing.",
        ],
        "required_components": [
            {"name": "ESP32 / Arduino Uno Controller", "quantity": "1x", "notes": "Gate & bay telemetry controller"},
            {"name": "IR Obstacle Sensors", "quantity": "6x", "notes": "4x bay slots + entry/exit triggers"},
            {"name": "SG90 Servo Motor", "quantity": "1x", "notes": "Boom barrier arm (0–90 deg)"},
            {"name": "16x2 I2C LCD Display", "quantity": "1x", "notes": "Live free-slot signboard"},
            {"name": "Red/Green Status LEDs + Buzzer", "quantity": "4x", "notes": "Per-bay occupancy indicators"},
            {"name": "5V 2A Power Supply + Foamboard Model", "quantity": "1x", "notes": "Scaled parking lot deck"},
        ],
        "working_principle": "Four IR sensors continuously monitor individual parking bays and update an occupancy bitmap. When a vehicle triggers the entrance IR sensor, the controller checks if `freeSlots > 0`; if yes, it lifts the SG90 barrier to 90 degrees until the car clears the gate, otherwise the LCD displays 'PARKING FULL'.",
        "construction_steps": [
            {"step": 1, "title": "Layout 4-Bay Parking Deck Model", "description": "Mark 4 numbered bays and an entrance lane on an acrylic or foamboard base."},
            {"step": 2, "title": "Install Per-Bay IR Sensors & LEDs", "description": "Place one IR sensor and green/red indicator LED at the back wall of each bay."},
            {"step": 3, "title": "Build Servo Boom Barrier & LCD Sign", "description": "Mount the SG90 servo at the entry booth with a lightweight barrier arm and fix the 16x2 LCD above it."},
            {"step": 4, "title": "Wire I2C LCD & Sensors", "description": "Connect LCD SDA/SCL to A4/A5 (or GPIO21/22 on ESP32) and IR sensors to digital inputs."},
            {"step": 5, "title": "Test Full-Lot Blocking & Live Web Sync", "description": "Fill all 4 bays with toy cars and confirm the entry barrier stays closed with 'FULL' on LCD."},
        ],
        "circuit_explanation": "Six digital IR sensors connect to GPIO inputs, the 16x2 LCD uses a 2-wire I2C backpack (address 0x27), and the SG90 gate servo connects to a PWM pin.",
        "circuit_connections": [
            {"source": "Entry / Exit IR", "target": "Arduino D2 / D3", "pin": "Digital In", "purpose": "Trigger boom gate open/close"},
            {"source": "Bay 1-4 IR Sensors", "target": "Arduino D4-D7", "pin": "Digital In", "purpose": "Track occupied vs free bays"},
            {"source": "SG90 Barrier Servo", "target": "Arduino D9", "pin": "PWM", "purpose": "Lift barrier arm 0 -> 90 deg"},
            {"source": "16x2 I2C LCD", "target": "Arduino A4 / A5", "pin": "I2C (0x27)", "purpose": "Display free slots & FULL alert"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Servo.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
Servo gate;

const int ENTRY_IR = 2, EXIT_IR = 3;
const int bays[4] = {4, 5, 6, 7};

void setup() {
  lcd.init(); lcd.backlight();
  gate.attach(9); gate.write(0);
  pinMode(ENTRY_IR, INPUT); pinMode(EXIT_IR, INPUT);
  for (int b : bays) pinMode(b, INPUT);
}

void loop() {
  int occupied = 0;
  for (int b : bays) if (digitalRead(b) == LOW) occupied++;
  int freeSlots = 4 - occupied;

  lcd.setCursor(0, 0);
  lcd.print("ROBOMART PARKING");
  lcd.setCursor(0, 1);
  if (freeSlots == 0) lcd.print("STATUS: FULL    ");
  else { lcd.print("FREE SLOTS: "); lcd.print(freeSlots); lcd.print("   "); }

  if (digitalRead(ENTRY_IR) == LOW && freeSlots > 0) {
    gate.write(90); delay(2500); gate.write(0);
  }
  if (digitalRead(EXIT_IR) == LOW) {
    gate.write(90); delay(2500); gate.write(0);
  }
  delay(120);
}""",
        "applications": [
            "University campus & shopping mall smart parking guidance",
            "Automated gated residential society entry control",
            "Airport multi-level bay availability signboards",
            "Smart city IoT traffic congestion reduction",
        ],
        "advantages": [
            "Eliminates drivers circling full parking lots",
            "Low-cost IR + I2C hardware scales easily to 16+ bays",
            "Clear visual LCD & web status updates in real time",
        ],
        "limitations": [
            "Overhead/rear IR sensors must be shielded from rain outdoors",
            "Cannot distinguish motorcycles vs cars without dual-height sensors",
            "Requires RFID/ANPR upgrade for automated billing",
        ],
        "team_name": "Team ParkSense (Demo)",
        "university": "IoT & Smart Cities Lab (Demo)",
        "members": ["Muneeb Ahmed", "Ayesha Khan"],
        "image_url": "/assets/images/projects/automatic-parking-system.svg",
        "gallery_images": ["/assets/images/projects/automatic-parking-system.svg", "/assets/images/project-custom.svg"],
        "demo_video_url": "demo-simulation://automatic-parking",
    },
]
