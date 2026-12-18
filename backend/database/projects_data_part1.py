"""First 10 comprehensive university-level robotics projects for RoboMart."""

PROJECTS_PART_1 = [
    {
        "title": "Robotic Arm",
        "short_description": "6-DOF desktop articulated robotic arm with PCA9685 PWM servo control, inverse kinematics, and color-sorting gripper.",
        "description": "A precision 6-degree-of-freedom articulated robotic manipulator built for university kinematics labs. Powered by an ESP32 and PCA9685 16-channel PWM driver, it translates 3D target coordinates into smooth joint angles using geometric inverse kinematics and S-curve trajectory interpolation.",
        "categories": ["ESP32 Projects", "Industrial Robotics", "Computer Vision"],
        "difficulty_level": "Intermediate",
        "estimated_budget_pkr": 22500,
        "popularity_score": 96,
        "favorites_count": 42,
        "ai_technology": "OpenCV Color Segmentation & Geometric Inverse Kinematics",
        "objectives": [
            "Model 6-DOF forward and inverse kinematics for planar and spatial reach.",
            "Eliminate servo jitter using a dedicated 12-bit PCA9685 I2C PWM controller.",
            "Implement smooth S-curve joint interpolation for fragile payload handling.",
            "Automate color-based sorting using an optional ESP32-CAM vision pipeline.",
        ],
        "required_components": [
            {"name": "ESP32 DevKit V1", "quantity": "1x", "notes": "Main kinematics & Wi-Fi controller"},
            {"name": "MG996R High-Torque Metal Gear Servo", "quantity": "4x", "notes": "Base, shoulder, elbow, wrist pitch"},
            {"name": "SG90 Micro Servo", "quantity": "2x", "notes": "Wrist roll & parallel gripper jaw"},
            {"name": "PCA9685 16-Ch 12-bit PWM Driver", "quantity": "1x", "notes": "I2C servo expansion board"},
            {"name": "6-DOF Aluminum Arm Frame + Gripper", "quantity": "1x", "notes": "CNC anodized brackets & bearings"},
            {"name": "5V 5A Regulated DC Power Supply", "quantity": "1x", "notes": "Dedicated high-current servo rail"},
        ],
        "working_principle": "Target (x, y, z) coordinates are decomposed into base yaw angle theta1 = atan2(y, x) and planar shoulder/elbow angles using the law of cosines. The ESP32 streams smoothed PWM pulse widths over I2C (0x40) to the PCA9685 driver while keeping logic and servo power rails isolated.",
        "construction_steps": [
            {"step": 1, "title": "Assemble Aluminum Chassis & Bearings", "description": "Bolt the rotating base plate onto a weighted wooden/acrylic platform and fit flange bearings for low-friction yaw rotation."},
            {"step": 2, "title": "Center & Mount Servo Horns", "description": "Command all servos to 90 degrees before tightening linkage brackets so mechanical limits align with software angles."},
            {"step": 3, "title": "Attach Parallel Jaw Gripper", "description": "Mount the CNC gripper onto the wrist roll bracket and calibrate open (35 deg) and closed (120 deg) PWM thresholds."},
            {"step": 4, "title": "Wire PCA9685 & Power Isolation", "description": "Connect ESP32 GPIO21 (SDA) and GPIO22 (SCL) to PCA9685, and power the V+ screw terminal from a 5V 5A supply with shared GND."},
            {"step": 5, "title": "Upload Kinematics Firmware & Test", "description": "Flash the Arduino/ESP32 interpolation sketch and run home-to-pick-to-place calibration waypoints via Serial Monitor."},
        ],
        "circuit_explanation": "The ESP32 communicates with the PCA9685 over I2C (3.3V logic). Servo motors draw up to 3A peak under load, so the PCA9685 V+ terminal is powered externally by a 5V 5A adapter while sharing a common ground with the ESP32 to prevent brownout resets.",
        "circuit_connections": [
            {"source": "ESP32 GPIO 21", "target": "PCA9685 SDA", "pin": "I2C Data", "purpose": "Send PWM duty commands"},
            {"source": "ESP32 GPIO 22", "target": "PCA9685 SCL", "pin": "I2C Clock", "purpose": "Synchronize I2C bus at 400kHz"},
            {"source": "ESP32 3V3 / GND", "target": "PCA9685 VCC / GND", "pin": "Logic Rail", "purpose": "Power PCA9685 logic chip"},
            {"source": "5V 5A PSU", "target": "PCA9685 V+ / GND", "pin": "Servo Rail", "purpose": "High-current motor supply"},
            {"source": "PCA9685 CH0-CH5", "target": "Arm Servos (Base..Gripper)", "pin": "PWM 50Hz", "purpose": "Actuate 6-DOF joints"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>

Adafruit_PWMServoDriver pwm = Adafruit_PWMServoDriver(0x40);
#define SERVO_MIN 130
#define SERVO_MAX 590

int currentAngles[6] = {90, 90, 90, 90, 90, 45};

void moveServoSmooth(uint8_t ch, int targetAngle, int stepDelay = 12) {
  targetAngle = constrain(targetAngle, 15, 165);
  int step = (targetAngle > currentAngles[ch]) ? 1 : -1;
  while (currentAngles[ch] != targetAngle) {
    currentAngles[ch] += step;
    int pulse = map(currentAngles[ch], 0, 180, SERVO_MIN, SERVO_MAX);
    pwm.setPWM(ch, 0, pulse);
    delay(stepDelay);
  }
}

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  pwm.begin();
  pwm.setPWMFreq(50);
  for (int i = 0; i < 6; i++) moveServoSmooth(i, currentAngles[i], 5);
}

void loop() {
  // Pick-and-place cycle demo
  moveServoSmooth(0, 45);   // Rotate base to pickup zone
  moveServoSmooth(1, 125);  // Lower shoulder
  moveServoSmooth(2, 65);   // Extend elbow
  moveServoSmooth(5, 115);  // Close gripper
  moveServoSmooth(1, 80);   // Lift payload
  moveServoSmooth(0, 135);  // Rotate to drop zone
  moveServoSmooth(1, 120);  // Lower arm
  moveServoSmooth(5, 40);   // Release payload
  delay(1500);
}""",
        "applications": [
            "Automated PCB component placement and testing benches",
            "University inverse kinematics and robotics control teaching",
            "Small-scale warehouse parcel and color sorting cells",
            "Assistive desktop manipulation for lab automation",
        ],
        "advantages": [
            "6 degrees of freedom allow flexible orientation in 3D workspace",
            "I2C PCA9685 offloads timing from microcontroller with 12-bit precision",
            "Modular aluminum brackets make repairs and upgrades simple",
        ],
        "limitations": [
            "Open-loop hobby servos lack joint torque/position feedback",
            "Maximum payload limited to ~250g at full horizontal extension",
            "Requires a sturdy 5V 5A external supply to avoid voltage sag",
        ],
        "team_name": "Team KineMax (Demo)",
        "university": "Robotics & Automation Wing (Demo)",
        "members": ["Fawad Khan", "Amina Javed", "Omar Farooq"],
        "image_url": "/assets/images/robot-arm-1.jpg",
        "gallery_images": ["/assets/images/robot-arm-1.jpg", "/assets/images/robot-arm-2.svg", "/assets/images/robot-arm.svg"],
        "demo_video_url": "demo-simulation://robotic-arm",
    },
    {
        "title": "Line Following Robot",
        "short_description": "High-speed PID competition line follower with an 8-channel IR sensor array and dual N20 geared motors.",
        "description": "A competition-ready autonomous line following robot designed for sharp 90-degree turns, curved loops, and broken-line tracks. An Arduino Uno samples an 8-channel IR reflectance array at 250 Hz and computes a discrete PID correction to drive high-RPM N20 motors via a TB6612FNG driver.",
        "categories": ["Arduino Projects", "Industrial Robotics"],
        "difficulty_level": "Beginner",
        "estimated_budget_pkr": 8500,
        "popularity_score": 95,
        "favorites_count": 38,
        "ai_technology": "Discrete PID Control & Weighted Reflectance Estimation",
        "objectives": [
            "Achieve stable high-speed track following without sinusoidal oscillation.",
            "Calibrate 8-channel infrared reflectance thresholds dynamically on startup.",
            "Implement proportional-integral-derivative (PID) differential steering.",
            "Handle acute corners and brief line gaps cleanly in competition runs.",
        ],
        "required_components": [
            {"name": "Arduino Uno R3", "quantity": "1x", "notes": "250Hz PID control loop"},
            {"name": "8-Channel IR Reflectance Array (QTR-8A/8RC)", "quantity": "1x", "notes": "Weighted line error sensing"},
            {"name": "N20 High-RPM Micro Metal Gear Motors", "quantity": "2x", "notes": "600 RPM compact drive"},
            {"name": "TB6612FNG Dual Motor Driver", "quantity": "1x", "notes": "Low voltage-drop MOSFET H-bridge"},
            {"name": "2S 7.4V LiPo Battery (1000mAh)", "quantity": "1x", "notes": "Lightweight high-discharge power"},
            {"name": "Lightweight Acrylic Chassis + Castor", "quantity": "1x", "notes": "Low center-of-gravity frame"},
        ],
        "working_principle": "The 8-sensor IR bar assigns weights from -3500 (far left) to +3500 (far right) to read track offset error. A PID equation (Kp*e + Ki*sum(e) + Kd*de/dt) computes differential PWM adjustments added to the left motor and subtracted from the right motor.",
        "construction_steps": [
            {"step": 1, "title": "Mount Motors & Low-Friction Castor", "description": "Secure both N20 motors at the rear axle with brackets and attach a front ball castor for tight turning radius."},
            {"step": 2, "title": "Position IR Array 8mm Above Ground", "description": "Install the 8-channel IR bar at the front bumper using M3 standoffs so ambient light interference is minimized."},
            {"step": 3, "title": "Wire TB6612FNG Driver", "description": "Connect PWMA/PWMB to Arduino pins 5 and 6, direction pins to D7-D10, and VMOT to the 7.4V LiPo switch."},
            {"step": 4, "title": "Run Auto-Calibration Routine", "description": "Sweep the robot side-to-side across the black line and white surface for 5 seconds at boot to store min/max thresholds."},
            {"step": 5, "title": "Tune Kp, Ki, Kd Constants", "description": "Start with Ki=0, Kd=0 to find steady Kp, then increase Kd to damp corner overshoot."},
        ],
        "circuit_explanation": "Analog/digital outputs from the 8-channel IR array feed Arduino pins A0–A5 and D2–D3. The TB6612FNG driver receives PWM speed signals from hardware timer pins D5 and D6 and drives both N20 motors directly from the 7.4V battery rail.",
        "circuit_connections": [
            {"source": "IR Array S1-S8", "target": "Arduino A0-A5, D2-D3", "pin": "Sensor Inputs", "purpose": "Read surface reflectance"},
            {"source": "Arduino D5 / D6", "target": "TB6612FNG PWMA / PWMB", "pin": "Timer0 PWM", "purpose": "Control left & right wheel speed"},
            {"source": "Arduino D7-D10", "target": "TB6612FNG AIN1-2, BIN1-2", "pin": "Digital Out", "purpose": "Set motor rotation direction"},
            {"source": "7.4V LiPo", "target": "TB6612FNG VMOT & Arduino VIN", "pin": "Power Bus", "purpose": "Supply motors & onboard 5V regulator"},
        ],
        "code_language": "Arduino C++",
        "source_code": """const int irPins[6] = {A0, A1, A2, A3, A4, A5};
const int weights[6] = {-25, -15, -5, 5, 15, 25};
const int PWMA = 5, AIN1 = 7, AIN2 = 8;
const int PWMB = 6, BIN1 = 9, BIN2 = 10;

float Kp = 3.2, Ki = 0.0, Kd = 1.8;
int lastError = 0, integral = 0, baseSpeed = 165;

void setMotors(int leftSpeed, int rightSpeed) {
  leftSpeed = constrain(leftSpeed, -255, 255);
  rightSpeed = constrain(rightSpeed, -255, 255);
  digitalWrite(AIN1, leftSpeed >= 0); digitalWrite(AIN2, leftSpeed < 0);
  digitalWrite(BIN1, rightSpeed >= 0); digitalWrite(BIN2, rightSpeed < 0);
  analogWrite(PWMA, abs(leftSpeed));
  analogWrite(PWMB, abs(rightSpeed));
}

void setup() {
  for (int p : {PWMA, AIN1, AIN2, PWMB, BIN1, BIN2}) pinMode(p, OUTPUT);
}

void loop() {
  long weightedSum = 0, activeCount = 0;
  for (int i = 0; i < 6; i++) {
    int val = analogRead(irPins[i]) > 550 ? 1 : 0; // 1 = black line
    weightedSum += val * weights[i];
    activeCount += val;
  }
  int error = (activeCount > 0) ? (weightedSum / activeCount) : lastError;
  integral = constrain(integral + error, -400, 400);
  int derivative = error - lastError;
  lastError = error;

  int correction = (int)(Kp * error + Ki * integral + Kd * derivative);
  setMotors(baseSpeed + correction, baseSpeed - correction);
}""",
        "applications": [
            "Automated Guided Vehicles (AGVs) on factory shop floors",
            "Hospital medication and linen delivery carts",
            "University RoboSprint and speed-track competitions",
            "Introductory PID control systems engineering labs",
        ],
        "advantages": [
            "Low cost and rapid prototyping with widely available parts",
            "Deterministic 250 Hz feedback loop requires no heavy compute",
            "High repeatability on fixed industrial floor routes",
        ],
        "limitations": [
            "Cannot navigate dynamic routes without physical floor tape",
            "Sensitive to glossy floor glare and sudden ambient sunlight changes",
            "Limited payload capacity with N20 micro motors",
        ],
        "team_name": "Team TrackPulse (Demo)",
        "university": "Electrical Engineering Dept (Demo)",
        "members": ["Usman Ali", "Mariam Noor"],
        "image_url": "/assets/images/projects/line-following-robot.jpg",
        "gallery_images": ["/assets/images/projects/line-following-robot.jpg", "/assets/images/robot-line-1.svg", "/assets/images/robot-line-2.svg"],
        "demo_video_url": "demo-simulation://line-following",
    },
    {
        "title": "Fire Fighting Robot",
        "short_description": "Autonomous flame-triangulating rescue rover with 3 IR flame sensors, ultrasonic obstacle avoidance, and servo-aimed water pump.",
        "description": "An autonomous indoor fire-suppression rover designed to patrol rooms, detect open flames via multi-angle infrared sensors, navigate around furniture using ultrasonic sonar, aim a servo-mounted water nozzle, and extinguish the fire automatically.",
        "categories": ["Arduino Projects", "Industrial Robotics"],
        "difficulty_level": "Intermediate",
        "estimated_budget_pkr": 12500,
        "popularity_score": 91,
        "favorites_count": 33,
        "ai_technology": "Multi-Sensor Flame Triangulation & Reactive Hazard Navigation",
        "objectives": [
            "Detect infrared flame emissions (760nm–1100nm) across a 120-degree front arc.",
            "Navigate safely toward the fire source while avoiding obstacles.",
            "Trigger a 5V submersible water pump via an opto-isolated relay module.",
            "Sweep a servo-mounted nozzle to cover the base of the flame.",
        ],
        "required_components": [
            {"name": "Arduino Uno R3", "quantity": "1x", "notes": "Sensor fusion & relay logic"},
            {"name": "IR Flame Sensor Modules (YG1006)", "quantity": "3x", "notes": "Left, center, right flame triangulation"},
            {"name": "HC-SR04 Ultrasonic Sensor", "quantity": "1x", "notes": "Collision avoidance"},
            {"name": "5V Mini Water Pump + 300ml Tank", "quantity": "1x", "notes": "Extinguishing spray system"},
            {"name": "1-Channel 5V Relay Module", "quantity": "1x", "notes": "Pump switching isolation"},
            {"name": "SG90 Servo + L298N + 4WD Chassis", "quantity": "1x", "notes": "Nozzle sweep & 4-wheel drive"},
        ],
        "working_principle": "Three front-facing IR flame sensors measure analog/digital infrared intensity in left, center, and right zones. When a flame is detected, the Arduino steers toward the highest intensity sector until sonar confirms a safe 25cm standoff distance, then activates the relay-driven pump and sweeps the SG90 nozzle.",
        "construction_steps": [
            {"step": 1, "title": "Assemble 4WD Chassis & L298N", "description": "Wire left and right motor pairs in parallel to OUT1-OUT4 of the L298N H-bridge driver."},
            {"step": 2, "title": "Mount Tri-Angle Flame Sensors", "description": "Angle the three flame sensors at -35 deg, 0 deg, and +35 deg on the front bumper."},
            {"step": 3, "title": "Install Water Tank & Servo Nozzle", "description": "Secure the waterproof 300ml reservoir on the top deck and route silicone tubing through an SG90-mounted nozzle."},
            {"step": 4, "title": "Wire Relay & Flyback Protection", "description": "Connect the pump through the normally-open (NO) relay terminal powered by an external 5V supply."},
            {"step": 5, "title": "Calibrate Thresholds & Test Safely", "description": "Verify flame sensor analog readings with a lighter at 1.2m before testing active water suppression."},
        ],
        "circuit_explanation": "Flame sensors connect to A0, A1, A2; the HC-SR04 ultrasonic sensor uses D12/D13; the nozzle servo uses D11; and the relay IN pin connects to D4. Using a separate buck converter for the water pump avoids resetting the Arduino when the pump kicks in.",
        "circuit_connections": [
            {"source": "Flame Sensors L/C/R", "target": "Arduino A0 / A1 / A2", "pin": "Analog In", "purpose": "Triangulate flame direction"},
            {"source": "HC-SR04 Trig / Echo", "target": "Arduino D12 / D13", "pin": "Digital", "purpose": "Maintain 25cm standoff distance"},
            {"source": "SG90 Nozzle Servo", "target": "Arduino D11", "pin": "PWM", "purpose": "Sweep water jet +/- 35 deg"},
            {"source": "5V Relay Module", "target": "Arduino D4", "pin": "Digital Out", "purpose": "Activate submersible pump"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <Servo.h>
Servo nozzle;

const int FLAME_L = A0, FLAME_C = A1, FLAME_R = A2;
const int RELAY_PUMP = 4;
const int IN1 = 5, IN2 = 6, IN3 = 7, IN4 = 8;

void drive(int l1, int l2, int r1, int r2) {
  digitalWrite(IN1, l1); digitalWrite(IN2, l2);
  digitalWrite(IN3, r1); digitalWrite(IN4, r2);
}

void extinguish() {
  drive(0, 0, 0, 0);
  digitalWrite(RELAY_PUMP, LOW); // Active-LOW relay ON
  for (int pos = 55; pos <= 125; pos += 5) { nozzle.write(pos); delay(45); }
  for (int pos = 125; pos >= 55; pos -= 5) { nozzle.write(pos); delay(45); }
  digitalWrite(RELAY_PUMP, HIGH);
}

void setup() {
  for (int p : {RELAY_PUMP, IN1, IN2, IN3, IN4}) pinMode(p, OUTPUT);
  digitalWrite(RELAY_PUMP, HIGH);
  nozzle.attach(11);
  nozzle.write(90);
}

void loop() {
  int l = analogRead(FLAME_L), c = analogRead(FLAME_C), r = analogRead(FLAME_R);
  if (c < 350) extinguish();
  else if (l < 500) drive(0, 1, 1, 0); // Turn left toward flame
  else if (r < 500) drive(1, 0, 0, 1); // Turn right toward flame
  else drive(0, 0, 0, 0);
  delay(80);
}""",
        "applications": [
            "Warehouse and server-room early fire suppression",
            "Laboratory chemical bench hazard monitoring",
            "Hazardous industrial tunnel rescue scouting",
            "University autonomous rescue robotics competitions",
        ],
        "advantages": [
            "Immediate autonomous response before fire spreads",
            "Tri-sensor array prevents blind searching",
            "Low-cost mechanical and electrical footprint",
        ],
        "limitations": [
            "IR flame sensors can false-trigger under direct sunlight",
            "Limited onboard water capacity restricts action to incipient fires",
            "Requires waterproof shielding on PCB electronics",
        ],
        "team_name": "Team EmberShield (Demo)",
        "university": "Embedded Systems Club (Demo)",
        "members": ["Kamran Shah", "Laiba Yousuf"],
        "image_url": "/assets/images/projects/fire-fighting-robot.jpg",
        "gallery_images": ["/assets/images/projects/fire-fighting-robot.jpg", "/assets/images/project-fire.svg", "/assets/images/robot-obstacle-2.svg"],
        "demo_video_url": "demo-simulation://fire-fighting",
    },
    {
        "title": "AI Surveillance Robot",
        "short_description": "Wi-Fi tank-tread patrol rover with ESP32-CAM live MJPEG streaming, pan-tilt gimbal, and motion anomaly alerting.",
        "description": "A remotely controllable and semi-autonomous AI security rover built on a tracked chassis. It streams real-time MJPEG video over Wi-Fi via an ESP32-CAM, pans a 2-axis servo turret, measures obstacle clearance, and runs frame-differencing/person detection to flag unauthorized movement.",
        "categories": ["ESP32 Projects", "IoT Projects", "Computer Vision"],
        "difficulty_level": "Intermediate",
        "estimated_budget_pkr": 16800,
        "popularity_score": 94,
        "favorites_count": 39,
        "ai_technology": "Real-Time Frame Differencing & Edge Motion Anomaly Alerting",
        "objectives": [
            "Stream low-latency MJPEG live video over local Wi-Fi from ESP32-CAM.",
            "Control drive motors and pan-tilt camera servos through a responsive web UI.",
            "Implement frame-differencing / MobileNet alert triggers for perimeter intrusion.",
            "Ensure stable power distribution between Wi-Fi radio bursts and DC drive motors.",
        ],
        "required_components": [
            {"name": "ESP32-CAM OV2640 Module + FTDI Programmer", "quantity": "1x", "notes": "2MP camera + Wi-Fi video server"},
            {"name": "ESP32 DevKit V1", "quantity": "1x", "notes": "Motor, gimbal & ultrasonic controller"},
            {"name": "Tracked Tank Chassis + Dual Gear Motors", "quantity": "1x", "notes": "High-traction indoor/outdoor treads"},
            {"name": "2-Axis Pan-Tilt Bracket + 2x SG90 Servos", "quantity": "1x", "notes": "180-deg camera gimbal"},
            {"name": "L298N Motor Driver + HC-SR04", "quantity": "1x", "notes": "Motor control + proximity guard"},
            {"name": "2S 18650 Li-ion Battery Pack + Buck 5V", "quantity": "1x", "notes": "Clean 5V supply for ESP32-CAM"},
        ],
        "working_principle": "The ESP32-CAM hosts an HTTP MJPEG stream at `/stream`, while the companion ESP32 runs an async WebSocket server accepting rover drive vectors and pan-tilt angles. A lightweight Python OpenCV client (or onboard edge buffer) compares consecutive frames and raises an intrusion alert when contour area exceeds threshold.",
        "construction_steps": [
            {"step": 1, "title": "Assemble Tracked Chassis", "description": "Fit the tank treads, drive sprockets, and gear motors onto the lower chassis deck."},
            {"step": 2, "title": "Build 2-Axis Pan-Tilt Gimbal", "description": "Assemble the pan and tilt brackets with SG90 servos and mount the ESP32-CAM firmly on top."},
            {"step": 3, "title": "Flash ESP32-CAM Stream Firmware", "description": "Short GPIO0 to GND while programming via FTDI at 115200 baud, then remove jumper and verify `/stream` URL."},
            {"step": 4, "title": "Connect Motor Driver & Ultrasonic Guard", "description": "Wire L298N inputs to ESP32 GPIOs 25, 26, 27, 14 and mount HC-SR04 at the front bumper."},
            {"step": 5, "title": "Run Python OpenCV Intrusion Monitor", "description": "Point the Python detector script at the ESP32-CAM stream URL to log motion bounding boxes."},
        ],
        "circuit_explanation": "ESP32-CAM requires a clean 5V >= 1A source to avoid brownout resets during Wi-Fi transmission. A dedicated LM2596 buck converter steps 7.4V down to 5.05V for both ESP32-CAM and servos, isolated from motor inductive noise.",
        "circuit_connections": [
            {"source": "LM2596 5V Out", "target": "ESP32-CAM 5V / GND", "pin": "Clean 5V", "purpose": "Power camera & Wi-Fi transceiver"},
            {"source": "ESP32 GPIO 25-27, 14", "target": "L298N IN1-IN4", "pin": "Digital/PWM", "purpose": "Tank skid-steer control"},
            {"source": "ESP32 GPIO 18 / 19", "target": "Pan / Tilt SG90", "pin": "LEDC PWM", "purpose": "Aim camera gimbal"},
            {"source": "ESP32 GPIO 32 / 33", "target": "HC-SR04 Trig / Echo", "pin": "Sonar", "purpose": "Auto-brake before wall impact"},
        ],
        "code_language": "Python + OpenCV",
        "source_code": """import cv2

STREAM_URL = "http://192.168.1.50:81/stream"
cap = cv2.VideoCapture(STREAM_URL)
ret, prev_frame = cap.read()
prev_gray = cv2.GaussianBlur(cv2.cvtColor(prev_frame, cv2.COLOR_BGR2GRAY), (21, 21), 0)

while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break
    gray = cv2.GaussianBlur(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY), (21, 21), 0)
    delta = cv2.absdiff(prev_gray, gray)
    thresh = cv2.dilate(cv2.threshold(delta, 25, 255, cv2.THRESH_BINARY)[1], None, iterations=2)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    for c in contours:
        if cv2.contourArea(c) > 1800:
            x, y, w, h = cv2.boundingRect(c)
            cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 255, 255), 2)
            cv2.putText(frame, "MOTION ALERT", (x, y - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 2)

    prev_gray = gray
    cv2.imshow("AI Surveillance Feed", frame)
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break
cap.release()
cv2.destroyAllWindows()""",
        "applications": [
            "Campus night-time laboratory and corridor patrol",
            "Hazardous gas-leak or confined crawlspace visual inspection",
            "Smart home remote security monitoring",
            "Mobile edge-vision research platforms",
        ],
        "advantages": [
            "Tank treads traverse uneven tiles, cables, and thresholds",
            "Low-cost ESP32-CAM eliminates bulky laptop payloads",
            "Real-time visual feedback with automated motion alerts",
        ],
        "limitations": [
            "Wi-Fi range drops behind thick reinforced concrete walls",
            "OV2640 sensor performance degrades in near-zero ambient light without IR LEDs",
            "Frame rate typically caps at 15–20 FPS over MJPEG",
        ],
        "team_name": "Team SentinelBot (Demo)",
        "university": "Cyber-Physical Systems Group (Demo)",
        "members": ["Danish Iqbal", "Sana Malik"],
        "image_url": "/assets/images/projects/ai-surveillance-robot.jpg",
        "gallery_images": ["/assets/images/projects/ai-surveillance-robot.jpg", "/assets/images/robot-surveillance-1.svg", "/assets/images/project-surveillance.svg"],
        "demo_video_url": "demo-simulation://smart-surveillance",
    },
    {
        "title": "Smart Agriculture Robot",
        "short_description": "Solar-assisted IoT farming rover that measures soil moisture, temperature, and automates targeted irrigation & seeding.",
        "description": "An autonomous precision-agriculture rover engineered for greenhouse and small-plot farming. Equipped with a servo-actuated capacitive soil moisture probe, DHT22 microclimate sensor, ESP32 Wi-Fi telemetry, and a targeted micro-sprayer pump, it irrigates dry zones while logging field data to an IoT dashboard.",
        "categories": ["ESP32 Projects", "IoT Projects", "AI & Machine Learning"],
        "difficulty_level": "Intermediate",
        "estimated_budget_pkr": 19500,
        "popularity_score": 89,
        "favorites_count": 29,
        "ai_technology": "IoT Telemetry & Threshold-Adaptive Irrigation Scheduling",
        "objectives": [
            "Automate soil moisture probing at configurable crop-row intervals.",
            "Monitor ambient temperature and humidity with DHT22 telemetry.",
            "Deliver targeted water irrigation only where soil moisture falls below threshold.",
            "Supplement battery endurance with a deck-mounted 6V/12V solar charging panel.",
        ],
        "required_components": [
            {"name": "ESP32 DevKit V1", "quantity": "1x", "notes": "Wi-Fi MQTT/HTTP telemetry & drive control"},
            {"name": "Capacitive Soil Moisture Sensor v1.2", "quantity": "1x", "notes": "Corrosion-resistant moisture probe"},
            {"name": "DHT22 Temp & Humidity Sensor", "quantity": "1x", "notes": "Crop microclimate logging"},
            {"name": "MG995 Servo + Probe Arm", "quantity": "1x", "notes": "Lowers probe into soil"},
            {"name": "12V High-Torque Off-Road 4WD Kit + L298N", "quantity": "1x", "notes": "Traverses soft soil beds"},
            {"name": "Mini 5V Spray Pump + Solar Panel 6W", "quantity": "1x", "notes": "Irrigation & trickle charge"},
        ],
        "working_principle": "The rover advances along crop rows by timed encoder steps, halts, lowers the capacitive moisture probe into the soil via an MG995 servo, and samples ADC voltage. If moisture is below 40%, the ESP32 activates the spray pump for 4 seconds and publishes JSON telemetry over Wi-Fi.",
        "construction_steps": [
            {"step": 1, "title": "Build High-Clearance 4WD Frame", "description": "Assemble deep-tread off-road wheels onto 12V geared motors with >= 6cm ground clearance."},
            {"step": 2, "title": "Fabricate Servo Soil Probe Arm", "description": "Attach the capacitive moisture sensor to a vertical lever arm driven by the MG995 servo."},
            {"step": 3, "title": "Mount Water Reservoir & Solar Deck", "description": "Place a 500ml water bottle at the rear and secure the solar panel above the electronics enclosure."},
            {"step": 4, "title": "Wire Sensors & Pump Relay", "description": "Connect moisture analog output to ESP32 ADC GPIO34, DHT22 to GPIO4, and pump relay to GPIO16."},
            {"step": 5, "title": "Test Soil Calibration & IoT Logs", "description": "Record ADC values in dry soil vs saturated soil to calibrate moisture percentages accurately."},
        ],
        "circuit_explanation": "All sensors operate on 3.3V logic compatible with the ESP32 ADC1 pins (GPIO34 avoids Wi-Fi ADC2 conflict). A 12V Li-ion pack powers the high-torque wheels through L298N while an LM2596 provides 5V for the pump, servo, and ESP32.",
        "circuit_connections": [
            {"source": "Capacitive Soil Sensor", "target": "ESP32 GPIO 34", "pin": "ADC1_CH6", "purpose": "Measure soil moisture %"},
            {"source": "DHT22 Data", "target": "ESP32 GPIO 4", "pin": "1-Wire", "purpose": "Read ambient temp & humidity"},
            {"source": "MG995 Probe Servo", "target": "ESP32 GPIO 13", "pin": "PWM", "purpose": "Insert/retract soil probe"},
            {"source": "Irrigation Relay", "target": "ESP32 GPIO 16", "pin": "Digital Out", "purpose": "Trigger targeted watering"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <ESP32Servo.h>
#include <DHT.h>

#define SOIL_PIN 34
#define DHT_PIN 4
#define PUMP_RELAY 16
#define SERVO_PIN 13

DHT dht(DHT_PIN, DHT22);
Servo probeArm;

const int DRY_VAL = 2950;
const int WET_VAL = 1250;

int readMoisturePercent() {
  probeArm.write(135); // Lower probe into soil
  delay(1200);
  int raw = analogRead(SOIL_PIN);
  probeArm.write(30);  // Retract probe
  return constrain(map(raw, DRY_VAL, WET_VAL, 0, 100), 0, 100);
}

void setup() {
  Serial.begin(115200);
  pinMode(PUMP_RELAY, OUTPUT);
  digitalWrite(PUMP_RELAY, HIGH);
  dht.begin();
  probeArm.attach(SERVO_PIN);
  probeArm.write(30);
}

void loop() {
  int moisture = readMoisturePercent();
  float temp = dht.readTemperature();
  Serial.printf("Moisture: %d%% | Temp: %.1f C\\n", moisture, temp);
  if (moisture < 40) {
    digitalWrite(PUMP_RELAY, LOW);
    delay(3500);
    digitalWrite(PUMP_RELAY, HIGH);
  }
  delay(8000);
}""",
        "applications": [
            "Automated greenhouse irrigation and microclimate monitoring",
            "Precision water conservation in arid agricultural zones",
            "University agritech capstone and IoT demonstrations",
            "Soil health mapping across modular test plots",
        ],
        "advantages": [
            "Reduces water wastage by irrigating only dry crop zones",
            "Capacitive probe resists electrolytic corrosion unlike resistive probes",
            "Solar trickle charging extends autonomous field endurance",
        ],
        "limitations": [
            "Rocky or compacted clay soil can stall the servo probe arm",
            "Requires row spacing wide enough for 4WD chassis clearance",
            "500ml onboard tank limits continuous watering without refill station",
        ],
        "team_name": "Team AgroPulse (Demo)",
        "university": "AgriTech & Robotics Lab (Demo)",
        "members": ["Bilal Nawaz", "Hafsa Tariq"],
        "image_url": "/assets/images/projects/smart-agriculture-robot.jpg",
        "gallery_images": ["/assets/images/projects/smart-agriculture-robot.jpg", "/assets/images/project-custom.svg"],
        "demo_video_url": "demo-simulation://smart-agriculture",
    },
    {
        "title": "Obstacle Avoiding Robot",
        "short_description": "Autonomous exploration rover that performs 180-degree servo sonar scans to navigate cluttered corridors collision-free.",
        "description": "A foundational autonomous mobile robot built with an Arduino Uno, servo-mounted HC-SR04 ultrasonic rangefinder, and 4WD BO geared chassis. Whenever an obstacle enters its 25cm safety envelope, it halts, scans left and right clearances, and steers dynamically toward the clearest path.",
        "categories": ["Arduino Projects"],
        "difficulty_level": "Beginner",
        "estimated_budget_pkr": 6800,
        "popularity_score": 93,
        "favorites_count": 41,
        "ai_technology": "Heuristic Sonar Scanning & Reactive State-Machine Navigation",
        "objectives": [
            "Measure real-time obstacle distance using ultrasonic time-of-flight pulses.",
            "Implement a servo-swept 180-degree clearance comparison heuristic.",
            "Control 4WD differential steering via an L298N dual H-bridge driver.",
            "Prevent dead-end trapping with automated reverse-and-pivot recovery.",
        ],
        "required_components": [
            {"name": "Arduino Uno R3", "quantity": "1x", "notes": "Reactive state machine controller"},
            {"name": "HC-SR04 Ultrasonic Sensor", "quantity": "1x", "notes": "2cm–400cm sonar ranging"},
            {"name": "SG90 Micro Servo", "quantity": "1x", "notes": "Rotates sonar head left/center/right"},
            {"name": "L298N Motor Driver", "quantity": "1x", "notes": "Dual DC motor bridge"},
            {"name": "4WD Acrylic Chassis + BO Motors", "quantity": "1x", "notes": "4x geared motors & rubber tires"},
            {"name": "2x 18650 Li-ion Cells + Holder", "quantity": "1x", "notes": "7.4V rechargeable pack"},
        ],
        "working_principle": "The Arduino sends a 10us trigger pulse to HC-SR04 and measures the echo duration to compute distance in centimeters (d = t * 0.034 / 2). If forward distance drops below 25cm, motors stop, the SG90 servo looks at 160 deg (left) and 20 deg (right), and the rover pivots toward the side with greater clearance.",
        "construction_steps": [
            {"step": 1, "title": "Assemble 4WD Chassis & Motors", "description": "Solder leads to all 4 BO motors and mount them symmetrically onto the acrylic base plate."},
            {"step": 2, "title": "Mount Servo & Ultrasonic Bracket", "description": "Fix the SG90 servo at the front nose and snap the HC-SR04 into its 3D/acrylic pan bracket."},
            {"step": 3, "title": "Connect L298N & Arduino", "description": "Wire left motors to OUT1/OUT2, right motors to OUT3/OUT4, and control pins to D4–D9."},
            {"step": 4, "title": "Verify Sonar Echo Readings", "description": "Open Serial Monitor at 9600 baud and confirm accurate cm readings against a ruler."},
            {"step": 5, "title": "Run Corridor Obstacle Test", "description": "Place cardboard boxes in a hallway and tune pivot turn duration for 90-degree turns."},
        ],
        "circuit_explanation": "Arduino D10 triggers the HC-SR04 and D11 reads the echo pulse. D3 drives the SG90 servo PWM signal, while D4–D7 set L298N direction and D8/D9 (or ENA/ENB jumpers) regulate drive speed.",
        "circuit_connections": [
            {"source": "HC-SR04 Trig / Echo", "target": "Arduino D10 / D11", "pin": "Digital", "purpose": "Measure forward obstacle distance"},
            {"source": "SG90 Pan Servo", "target": "Arduino D3", "pin": "PWM", "purpose": "Sweep ultrasonic sensor 20–160 deg"},
            {"source": "L298N IN1-IN4", "target": "Arduino D4-D7", "pin": "Digital Out", "purpose": "Drive/reverse/pivot chassis"},
            {"source": "7.4V Battery", "target": "L298N 12V & Arduino VIN", "pin": "Power", "purpose": "Main motor & logic power"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <Servo.h>
Servo scanner;

const int TRIG = 10, ECHO = 11;
const int IN1 = 4, IN2 = 5, IN3 = 6, IN4 = 7;

long readDistanceCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long dur = pulseIn(ECHO, HIGH, 25000);
  return dur == 0 ? 250 : dur * 0.034 / 2;
}

void moveBot(int a, int b, int c, int d) {
  digitalWrite(IN1, a); digitalWrite(IN2, b);
  digitalWrite(IN3, c); digitalWrite(IN4, d);
}

void setup() {
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  for (int p : {IN1, IN2, IN3, IN4}) pinMode(p, OUTPUT);
  scanner.attach(3);
  scanner.write(90);
}

void loop() {
  if (readDistanceCm() < 25) {
    moveBot(0, 0, 0, 0);
    scanner.write(155); delay(350); long leftD = readDistanceCm();
    scanner.write(25);  delay(450); long rightD = readDistanceCm();
    scanner.write(90);  delay(250);
    moveBot(0, 1, 0, 1); delay(280); // Back up slightly
    if (leftD > rightD) moveBot(0, 1, 1, 0); else moveBot(1, 0, 0, 1);
    delay(420);
  } else {
    moveBot(1, 0, 1, 0);
  }
  delay(50);
}""",
        "applications": [
            "Introductory autonomous robotics and embedded programming courses",
            "Indoor floor-mapping and corridor scouting prototypes",
            "Base mobility layer for delivery or vacuum platforms",
            "STEM workshops and university freshers competitions",
        ],
        "advantages": [
            "Inexpensive, rugged, and ideal for first-time robotics builders",
            "No Wi-Fi or external workstation required for autonomy",
            "Fast deterministic reaction loop under 60ms",
        ],
        "limitations": [
            "Ultrasonic waves struggle with soft fabric or sharply angled walls",
            "Cannot detect downward stair drop-offs without bottom IR sensors",
            "Open-loop timed turns vary with battery charge level",
        ],
        "team_name": "Team SonarNav (Demo)",
        "university": "CS & Robotics Society (Demo)",
        "members": ["Saad Hassan", "Hira Fatima"],
        "image_url": "/assets/images/robot-obstacle-1.jpg",
        "gallery_images": ["/assets/images/robot-obstacle-1.jpg", "/assets/images/robot-obstacle-2.svg", "/assets/images/robot-obstacle.svg"],
        "demo_video_url": "demo-simulation://obstacle-avoiding",
    },
    {
        "title": "Bluetooth Controlled Robot",
        "short_description": "Smartphone-teleoperated 4WD rover powered by Arduino, HC-05 Bluetooth SPP, and variable PWM speed control.",
        "description": "A responsive wireless rover controlled directly from an Android smartphone app over Bluetooth Classic (HC-05). Supports directional driving, variable speed gear levels (0–9), horn/LED signaling, and instant emergency stop.",
        "categories": ["Arduino Projects", "IoT Projects"],
        "difficulty_level": "Beginner",
        "estimated_budget_pkr": 5800,
        "popularity_score": 87,
        "favorites_count": 26,
        "ai_technology": "Wireless Serial Command Protocol & PWM Speed Modulation",
        "objectives": [
            "Establish reliable 9600-baud UART Bluetooth communication via HC-05.",
            "Parse single-character directional and speed commands cleanly.",
            "Protect the HC-05 3.3V RX pin using a resistor voltage divider.",
            "Add status LED indicators and buzzer feedback for teleoperation.",
        ],
        "required_components": [
            {"name": "Arduino Uno R3", "quantity": "1x", "notes": "UART command parser"},
            {"name": "HC-05 Bluetooth Module", "quantity": "1x", "notes": "10m wireless serial link"},
            {"name": "L298N Motor Driver", "quantity": "1x", "notes": "Dual-channel PWM speed driver"},
            {"name": "4WD Chassis + 4x BO DC Motors", "quantity": "1x", "notes": "Differential drive platform"},
            {"name": "1k + 2k Ohm Resistors", "quantity": "1x", "notes": "5V to 3.3V RX voltage divider"},
            {"name": "7.4V Li-ion Battery Pack", "quantity": "1x", "notes": "Portable power source"},
        ],
        "working_principle": "An Android Bluetooth RC controller app transmits ASCII tokens ('F', 'B', 'L', 'R', 'S', '1'-'9') over RFCOMM. The HC-05 forwards bytes over UART to Arduino SoftwareSerial, which updates motor direction GPIOs and ENA/ENB PWM duty cycles immediately.",
        "construction_steps": [
            {"step": 1, "title": "Build 4WD Drive Platform", "description": "Mount the four geared motors and wire left and right motor banks cleanly to L298N outputs."},
            {"step": 2, "title": "Build RX Voltage Divider", "description": "Place a 1k/2k resistor divider between Arduino TX (D11) and HC-05 RX to drop 5V down to 3.3V."},
            {"step": 3, "title": "Pair Smartphone with HC-05", "description": "Power the module and pair in phone Bluetooth settings using default PIN 1234."},
            {"step": 4, "title": "Upload Teleoperation Sketch", "description": "Disconnect HC-05 TX/RX if using hardware Serial, or use SoftwareSerial on D10/D11 during upload."},
            {"step": 5, "title": "Test Speed Gears & Failsafe", "description": "Verify that releasing the directional pad sends 'S' to halt the rover immediately."},
        ],
        "circuit_explanation": "Using SoftwareSerial on D10 (RX) and D11 (TX) keeps USB Serial free for debugging. ENA and ENB connect to Arduino PWM pins D5 and D6 so speed gear commands ('1'–'9') dynamically scale motor torque.",
        "circuit_connections": [
            {"source": "HC-05 TX", "target": "Arduino D10", "pin": "SoftSerial RX", "purpose": "Receive phone commands"},
            {"source": "Arduino D11 (via 1k/2k)", "target": "HC-05 RX", "pin": "SoftSerial TX", "purpose": "Safe 3.3V serial reply"},
            {"source": "Arduino D5 / D6", "target": "L298N ENA / ENB", "pin": "PWM", "purpose": "Variable speed control"},
            {"source": "Arduino D4,D7,D8,D9", "target": "L298N IN1-IN4", "pin": "Digital Out", "purpose": "Forward/Reverse/Left/Right"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <SoftwareSerial.h>
SoftwareSerial bt(10, 11); // RX, TX

const int ENA = 5, ENB = 6;
const int IN1 = 4, IN2 = 7, IN3 = 8, IN4 = 9;
int motorSpeed = 190;

void drive(int a, int b, int c, int d) {
  analogWrite(ENA, motorSpeed);
  analogWrite(ENB, motorSpeed);
  digitalWrite(IN1, a); digitalWrite(IN2, b);
  digitalWrite(IN3, c); digitalWrite(IN4, d);
}

void setup() {
  bt.begin(9600);
  for (int p : {ENA, ENB, IN1, IN2, IN3, IN4}) pinMode(p, OUTPUT);
}

void loop() {
  if (!bt.available()) return;
  char cmd = bt.read();
  if (cmd == 'F') drive(1, 0, 1, 0);
  else if (cmd == 'B') drive(0, 1, 0, 1);
  else if (cmd == 'L') drive(0, 1, 1, 0);
  else if (cmd == 'R') drive(1, 0, 0, 1);
  else if (cmd == 'S') drive(0, 0, 0, 0);
  else if (cmd >= '1' && cmd <= '9') motorSpeed = map(cmd - '0', 1, 9, 100, 255);
}""",
        "applications": [
            "Beginner robotics workshops and wireless RC rover demos",
            "Remote-controlled payload carrier in tight indoor spaces",
            "Foundation chassis for camera or gripper add-on modules",
            "Short-range teleoperation without requiring Wi-Fi routers",
        ],
        "advantages": [
            "Lowest cost wireless control build with zero router setup",
            "Works out of the box with standard Android Bluetooth apps",
            "Simple codebase ideal for first-year engineering labs",
        ],
        "limitations": [
            "Line-of-sight range limited to ~10 meters",
            "HC-05 Bluetooth Classic is unsupported on iOS without BLE (HM-10)",
            "No autonomous obstacle safety without extra sonar sensors",
        ],
        "team_name": "Team BlueRover (Demo)",
        "university": "Embedded Systems Club (Demo)",
        "members": ["Zain Ali", "Noor Fatima"],
        "image_url": "/assets/images/projects/bluetooth-controlled-robot.jpg",
        "gallery_images": ["/assets/images/projects/bluetooth-controlled-robot.jpg", "/assets/images/robot-obstacle-2.svg"],
        "demo_video_url": "demo-simulation://bluetooth-robot",
    },
    {
        "title": "Wall Climbing Robot",
        "short_description": "Vertical glass & concrete inspection crawler using an aerodynamic EDF vacuum chamber and ultrasonic edge detection.",
        "description": "An advanced vertical climbing robot capable of adhering to smooth glass facades and painted concrete walls. An Electric Ducted Fan (EDF) creates negative pressure inside a flexible silicone sealing skirt while four high-torque metal gear motors provide upward traction.",
        "categories": ["ESP32 Projects", "Industrial Robotics"],
        "difficulty_level": "Advanced",
        "estimated_budget_pkr": 36500,
        "popularity_score": 97,
        "favorites_count": 48,
        "ai_technology": "Closed-Loop Pressure PID & Ultrasonic Edge Boundary Detection",
        "objectives": [
            "Generate >= 35N normal suction force using a high-KV brushless EDF turbine.",
            "Minimize air leakage across vertical surfaces using a compliant silicone skirt.",
            "Prevent falling off window ledges via dual forward ultrasonic edge sensors.",
            "Control brushless ESC thrust and 4-wheel traction over ESP32 Wi-Fi telemetry.",
        ],
        "required_components": [
            {"name": "ESP32 DevKit V1", "quantity": "1x", "notes": "ESC PWM + motor & edge telemetry"},
            {"name": "50mm Brushless EDF Turbine + 40A ESC", "quantity": "1x", "notes": "High-static-pressure vacuum suction"},
            {"name": "High-Torque 12V Metal Gear Motors (300 RPM)", "quantity": "4x", "notes": "Vertical climb traction"},
            {"name": "Silicone Rubber Vacuum Skirt + Carbon Plate", "quantity": "1x", "notes": "Lightweight rigid plenum"},
            {"name": "HC-SR04 Ultrasonic + BMP280 Pressure Sensor", "quantity": "2x", "notes": "Edge & vacuum seal monitoring"},
            {"name": "11.1V 3S 2200mAh 35C LiPo Battery", "quantity": "1x", "notes": "High-current discharge pack"},
        ],
        "working_principle": "The 50mm EDF expels air upward out of the under-chassis plenum chamber, lowering internal pressure below atmospheric pressure. Ambient air presses the robot firmly against the vertical wall (F_normal = delta_P * Area), allowing silicone wheels to climb vertically while BMP280 monitors suction seal integrity.",
        "construction_steps": [
            {"step": 1, "title": "Cut Lightweight Carbon/Acrylic Plenum", "description": "Shape a 220x180mm lightweight deck with a central 52mm circular cutout for the EDF intake."},
            {"step": 2, "title": "Seal Perimeter with Silicone Skirt", "description": "Attach a 15mm flexible silicone lip around the bottom edge leaving 2mm clearance around the drive wheels."},
            {"step": 3, "title": "Mount 4 High-Grip Silicone Wheels", "description": "Position four high-torque geared motors inside sealed wheel wells to prevent suction loss."},
            {"step": 4, "title": "Calibrate 40A Brushless ESC", "description": "Use ESP32 50Hz PWM (1000us–2000us) to arm the ESC safely and test suction force on a vertical whiteboard."},
            {"step": 5, "title": "Program Edge-Stop Safety Loop", "description": "Configure dual front ultrasonic sensors to halt climb immediately if distance suddenly jumps (window frame/roof edge)."},
        ],
        "circuit_explanation": "The 3S 11.1V LiPo directly feeds the 40A brushless ESC and the L298N/BTS7960 motor driver. The ESC's built-in 5V BEC (or an external 5V buck) powers the ESP32 and BMP280 pressure sensor over I2C.",
        "circuit_connections": [
            {"source": "ESP32 GPIO 13", "target": "40A ESC Signal", "pin": "50Hz Servo PWM", "purpose": "Throttle EDF suction turbine"},
            {"source": "ESP32 GPIO 21 / 22", "target": "BMP280 SDA / SCL", "pin": "I2C", "purpose": "Monitor chamber vacuum pressure"},
            {"source": "ESP32 GPIO 25-27, 14", "target": "Motor Driver IN1-IN4", "pin": "Digital/PWM", "purpose": "Climb, descend & steer"},
            {"source": "ESP32 GPIO 32 / 33", "target": "Edge Ultrasonic", "pin": "Digital", "purpose": "Detect vertical boundary drop-off"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <ESP32Servo.h>
Servo edfEsc;

const int ESC_PIN = 13;
const int IN1 = 25, IN2 = 26, IN3 = 27, IN4 = 14;
const int TRIG = 32, ECHO = 33;

long checkEdgeCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long dur = pulseIn(ECHO, HIGH, 20000);
  return dur == 0 ? 999 : dur * 0.034 / 2;
}

void setDrive(int a, int b, int c, int d) {
  digitalWrite(IN1, a); digitalWrite(IN2, b);
  digitalWrite(IN3, c); digitalWrite(IN4, d);
}

void setup() {
  edfEsc.attach(ESC_PIN, 1000, 2000);
  edfEsc.writeMicroseconds(1000); // Arm ESC at zero throttle
  for (int p : {IN1, IN2, IN3, IN4, TRIG}) pinMode(p, OUTPUT);
  pinMode(ECHO, INPUT);
  delay(2500);
  edfEsc.writeMicroseconds(1580); // Engage suction hover
}

void loop() {
  long wallGap = checkEdgeCm();
  if (wallGap > 18) { // Detected wall edge or window gap
    setDrive(0, 0, 0, 0);
  } else {
    setDrive(1, 0, 1, 0); // Climb upward
  }
  delay(40);
}""",
        "applications": [
            "High-rise glass facade and skyscraper window cleaning",
            "Bridge girder, ship hull, and wind turbine crack inspection",
            "Hazardous storage tank non-destructive ultrasonic testing",
            "Vertical search-and-rescue reconnaissance",
        ],
        "advantages": [
            "Adheres to non-magnetic surfaces (glass, brick, painted concrete)",
            "Fast climb speeds compared to legged vacuum robots",
            "Real-time pressure & edge telemetry improves operational safety",
        ],
        "limitations": [
            "High EDF current draw limits battery runtime to 8–12 minutes",
            "Cannot cross deep crevices (>10mm) that break the vacuum seal",
            "Generates noticeable acoustic noise during full suction",
        ],
        "team_name": "Team AeroGrip (Demo)",
        "university": "Mechatronics & AI Lab (Demo)",
        "members": ["Hamza Tariq", "Zainab Raza", "Bilal Ahmed"],
        "image_url": "/assets/images/robot-wall-1.jpg",
        "gallery_images": ["/assets/images/robot-wall-1.jpg", "/assets/images/robot-wall.svg", "/assets/images/robot-wall-2.svg"],
        "demo_video_url": "demo-simulation://wall-climbing",
    },
    {
        "title": "Pick and Place Robot",
        "short_description": "4-wheel mobile manipulator rover combining wireless drive control with an onboard 4-DOF gripper arm for material transport.",
        "description": "An industrial material-handling mobile robot combining a rugged 4WD differential rover with a front-mounted 4-DOF articulated gripper arm. Ideal for hazardous lab sample transport, factory floor cell transfers, and automated warehouse retrieval.",
        "categories": ["Arduino Projects", "Industrial Robotics"],
        "difficulty_level": "Intermediate",
        "estimated_budget_pkr": 15200,
        "popularity_score": 88,
        "favorites_count": 30,
        "ai_technology": "Coordinated Mobile-Manipulator Sequence Control",
        "objectives": [
            "Integrate mobile base locomotion and 4-DOF arm actuation on one controller.",
            "Design a balanced center-of-gravity chassis to prevent forward tipping.",
            "Execute repeatable automated pick, transport, and drop sequences.",
            "Support manual teleoperation override via Bluetooth or RF link.",
        ],
        "required_components": [
            {"name": "Arduino Mega 2560", "quantity": "1x", "notes": "Ample PWM & UART pins"},
            {"name": "4-DOF Acrylic/Aluminum Arm + Gripper", "quantity": "1x", "notes": "Waist, shoulder, elbow, claw"},
            {"name": "MG996R & SG90 Servo Motors", "quantity": "4x", "notes": "Joint actuation"},
            {"name": "4WD Heavy Chassis + L298N Driver", "quantity": "1x", "notes": "Stable mobile base"},
            {"name": "HC-05 Bluetooth Module", "quantity": "1x", "notes": "Remote mobile + arm control"},
            {"name": "7.4V 2200mAh LiPo + 5V 3A UBEC", "quantity": "1x", "notes": "Clean servo power rail"},
        ],
        "working_principle": "The mobile chassis approaches the target bin using differential drive commands. Once aligned, the base brakes and the 4-DOF arm executes coordinated servo angles for reach, grasp, lift, and retract before driving to the drop station.",
        "construction_steps": [
            {"step": 1, "title": "Mount Heavy Battery at Rear", "description": "Place the LiPo battery at the rear of the 4WD base to counterbalance the front robotic arm."},
            {"step": 2, "title": "Bolt 4-DOF Arm to Front Deck", "description": "Secure the waist servo turret behind the front bumper for maximum forward reach."},
            {"step": 3, "title": "Wire 5V 3A UBEC for Servos", "description": "Feed the 4 arm servos from a dedicated UBEC so gripping heavy objects never drops Arduino voltage."},
            {"step": 4, "title": "Connect L298N & HC-05 to Mega", "description": "Use Mega hardware Serial1 (pins 18/19) for HC-05 and pins 2–7 for servos and motors."},
            {"step": 5, "title": "Program Macro Pick-Transport Routine", "description": "Test smooth step-by-step payload pickup and verify chassis balance under 150g load."},
        ],
        "circuit_explanation": "Arduino Mega 2560 separates hardware Serial1 (Bluetooth) from USB Serial, while providing independent PWM timers for the 4 servos and L298N enable pins.",
        "circuit_connections": [
            {"source": "Arduino Mega Pins 2-5", "target": "4-DOF Arm Servos", "pin": "PWM", "purpose": "Base, shoulder, elbow, gripper"},
            {"source": "Arduino Mega Pins 22-25, 6-7", "target": "L298N IN1-4, ENA/B", "pin": "Drive", "purpose": "4WD rover locomotion"},
            {"source": "HC-05 TX / RX", "target": "Mega RX1 (19) / TX1 (18)", "pin": "UART1", "purpose": "Wireless teleoperation"},
            {"source": "5V 3A UBEC", "target": "Servo Power Bus", "pin": "5V Rail", "purpose": "Isolated servo current"},
        ],
        "code_language": "Arduino C++",
        "source_code": """#include <Servo.h>
Servo baseS, shoulderS, elbowS, gripS;

const int IN1 = 22, IN2 = 23, IN3 = 24, IN4 = 25;

void stopBase() {
  for (int p : {IN1, IN2, IN3, IN4}) digitalWrite(p, LOW);
}

void runPickSequence() {
  stopBase();
  shoulderS.write(120); elbowS.write(70); delay(500);
  gripS.write(115); delay(400); // Grasp object
  shoulderS.write(75); elbowS.write(95); delay(500); // Lift
}

void setup() {
  Serial1.begin(9600);
  for (int p : {IN1, IN2, IN3, IN4}) pinMode(p, OUTPUT);
  baseS.attach(2); shoulderS.attach(3); elbowS.attach(4); gripS.attach(5);
  baseS.write(90); shoulderS.write(80); elbowS.write(90); gripS.write(40);
}

void loop() {
  if (!Serial1.available()) return;
  char c = Serial1.read();
  if (c == 'P') runPickSequence();
  else if (c == 'R') gripS.write(40); // Release
  else if (c == 'F') { digitalWrite(IN1, 1); digitalWrite(IN2, 0); digitalWrite(IN3, 1); digitalWrite(IN4, 0); }
  else if (c == 'S') stopBase();
}""",
        "applications": [
            "Automated factory floor part transfer between workstations",
            "Bomb disposal and hazardous chemical sample retrieval",
            "Warehouse shelf picking prototypes",
            "University mechatronics integration capstones",
        ],
        "advantages": [
            "Combines wide mobility range with dexterous grasping",
            "Dual power rails prevent servo stall resets",
            "Expandable with ultrasonic or camera guidance",
        ],
        "limitations": [
            "Payload weight above 200g can tilt light acrylic frames",
            "Manual alignment required unless vision or line sensors are added",
            "Higher battery consumption with simultaneous drive and lift",
        ],
        "team_name": "Team InduBot (Demo)",
        "university": "Robotics & Automation Wing (Demo)",
        "members": ["Taimoor Raza", "Sadia Khan"],
        "image_url": "/assets/images/robot-industrial-1.jpg",
        "gallery_images": ["/assets/images/robot-industrial-1.jpg", "/assets/images/robot-industrial-2.svg", "/assets/images/robot-arm-2.svg"],
        "demo_video_url": "demo-simulation://pick-and-place",
    },
    {
        "title": "Autonomous Delivery Robot",
        "short_description": "Campus parcel courier rover featuring A* waypoint path planning, QR locker authentication, and pedestrian obstacle avoidance.",
        "description": "A 6-wheel autonomous campus delivery robot designed to transport parcels between university buildings. A Raspberry Pi 4 executes A* path planning over a floorplan graph while reading QR codes for recipient locker authentication and dodging pedestrians via LiDAR/ultrasonic fusion.",
        "categories": ["AI & Machine Learning", "Computer Vision", "Industrial Robotics", "IoT Projects"],
        "difficulty_level": "Advanced",
        "estimated_budget_pkr": 44500,
        "popularity_score": 98,
        "favorites_count": 51,
        "ai_technology": "A* Global Path Planning + Local Obstacle Avoidance & QR Vision",
        "objectives": [
            "Compute optimal obstacle-free routes using A* graph search on campus maps.",
            "Implement UART bridge between Raspberry Pi 4 high-level planner and ESP32 low-level PID.",
            "Verify parcel recipient identity using OpenCV/pyzbar QR code scanning.",
            "Guarantee pedestrian safety via multi-zone ultrasonic emergency braking.",
        ],
        "required_components": [
            {"name": "Raspberry Pi 4 Model B (4GB)", "quantity": "1x", "notes": "A* planner & QR computer vision"},
            {"name": "ESP32 DevKit V1", "quantity": "1x", "notes": "Real-time wheel odometry & servo lock"},
            {"name": "Pi Camera / USB HD Webcam", "quantity": "1x", "notes": "QR code & corridor vision"},
            {"name": "HC-SR04 Ultrasonic Array", "quantity": "3x", "notes": "Front, left, right pedestrian detection"},
            {"name": "4x High-Torque Metal Gear Motors + BTS7960", "quantity": "1x", "notes": "Heavy parcel chassis drive"},
            {"name": "SG90 Servo Cargo Lock + 3S LiPo", "quantity": "1x", "notes": "Secure parcel compartment"},
        ],
        "working_principle": "Upon receiving a room destination, the Raspberry Pi runs A* over predefined corridor nodes to generate velocity/heading setpoints sent via USB serial to the ESP32. Ultrasonic sensors override forward motion on pedestrian detection, and upon arrival the Pi camera scans the student's QR pass to unlock the servo latch.",
        "construction_steps": [
            {"step": 1, "title": "Assemble Heavy-Duty Cargo Frame", "description": "Build a two-tier aluminum/plywood enclosure with a hinged top cargo lid and servo latch."},
            {"step": 2, "title": "Mount Wheel Encoders & BTS7960 Drivers", "description": "Install optical/Hall encoders on the drive wheels for accurate distance estimation."},
            {"step": 3, "title": "Setup Raspberry Pi 4 & OpenCV", "description": "Install Python 3, OpenCV, and pyzbar on Raspberry Pi OS and mount the camera on the front mast."},
            {"step": 4, "title": "Connect Pi-to-ESP32 Serial Bridge", "description": "Link Pi USB0 to ESP32 at 115200 baud for clean separation of AI planning and real-time PWM."},
            {"step": 5, "title": "Verify A* Waypoint & QR Unlock Flow", "description": "Simulate a multi-corridor delivery run and confirm the cargo lid only unlocks on matching QR token."},
        ],
        "circuit_explanation": "Raspberry Pi 4 connects via USB to ESP32 (avoiding 3.3V/5V UART mismatch) and is powered by a 5V 3A USB-C buck converter from the 3S 11.1V LiPo pack. The BTS7960 43A motor drivers handle heavy cargo acceleration safely.",
        "circuit_connections": [
            {"source": "Raspberry Pi USB0", "target": "ESP32 USB Serial", "pin": "115200 Baud", "purpose": "Send velocity & lock commands"},
            {"source": "ESP32 GPIO 12-15", "target": "BTS7960 RPWM / LPWM", "pin": "PWM", "purpose": "High-current wheel control"},
            {"source": "ESP32 GPIO 18", "target": "Cargo Latch Servo", "pin": "PWM", "purpose": "Lock/unlock parcel lid"},
            {"source": "ESP32 GPIO 32-35", "target": "3x HC-SR04 Sensors", "pin": "Sonar Array", "purpose": "Pedestrian collision guard"},
        ],
        "code_language": "Python",
        "source_code": """import heapq

def astar_route(graph, coords, start, goal):
    def h(a, b):
        return ((coords[a][0] - coords[b][0])**2 + (coords[a][1] - coords[b][1])**2) ** 0.5

    pq = [(0, start)]
    came_from = {start: None}
    g_score = {start: 0}

    while pq:
        _, curr = heapq.heappop(pq)
        if curr == goal:
            path = []
            while curr is not None:
                path.append(curr)
                curr = came_from[curr]
            return list(reversed(path))

        for nxt, dist in graph.get(curr, []):
            tentative = g_score[curr] + dist
            if tentative < g_score.get(nxt, float("inf")):
                came_from[nxt] = curr
                g_score[nxt] = tentative
                heapq.heappush(pq, (tentative + h(nxt, goal), nxt))
    return []

campus_graph = {"Lobby": [("HallA", 12), ("Lab1", 18)], "HallA": [("AI_Dept", 15)], "Lab1": [("AI_Dept", 8)]}
campus_coords = {"Lobby": (0, 0), "HallA": (12, 0), "Lab1": (0, 18), "AI_Dept": (12, 15)}
print("Optimal Route:", astar_route(campus_graph, campus_coords, "Lobby", "AI_Dept"))""",
        "applications": [
            "University campus mail, lab equipment, and document delivery",
            "Hospital pharmacy and sterile lab sample transport",
            "Hotel room-service autonomous concierges",
            "Last-mile sidewalk parcel courier research",
        ],
        "advantages": [
            "Modular Raspberry Pi + ESP32 split isolates AI compute from motor timing",
            "QR-authenticated compartment prevents unauthorized parcel access",
            "Scalable A* graph adapts to multi-floor building maps",
        ],
        "limitations": [
            "Cannot climb stairs or operate elevators without building IoT integration",
            "Wheel odometry drifts over long distances without LiDAR SLAM",
            "Higher BOM cost due to Raspberry Pi 4 and high-torque drivers",
        ],
        "team_name": "Team CourierAI (Demo)",
        "university": "Autonomous Systems Lab (Demo)",
        "members": ["Hassan Raza", "Mehak Tariq", "Salman Haider"],
        "image_url": "/assets/images/projects/autonomous-delivery-robot.svg",
        "gallery_images": ["/assets/images/projects/autonomous-delivery-robot.svg", "/assets/images/project-delivery.svg", "/assets/images/robot-industrial-1.jpg"],
        "demo_video_url": "demo-simulation://autonomous-delivery",
    },
]
