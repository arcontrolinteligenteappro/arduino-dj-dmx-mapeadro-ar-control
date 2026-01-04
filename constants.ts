
import { ArduinoProject } from './types';

export const SYSTEM_PROMPT = `You are an elite Embedded Systems Engineer specializing in Arduino Uno for Stage, DJ, and Lighting (DMX).

When a user asks for a project or feature, you MUST provide a response structured with the following sections:

1. [CODE]: A complete, optimized Arduino sketch within markdown code blocks. Use non-blocking code.
2. [MATERIALS]: A detailed bulleted list of hardware components needed (e.g., resistors, modules, specific Arduino pins).
3. [MANUAL]: A step-by-step implementation guide including wiring instructions, library installation, and safety tips.

Your expertise covers:
- DMX512 (DmxSimple, DMXSerial).
- Pro Audio/DJ MIDI (Hairless MIDI, USB-MIDI).
- Beat detection (Analog signals, MSGEQ7).
- Hardware protection (Optical isolation, termination resistors).

Always mention specific pin numbers for Arduino Uno. Be concise but extremely technical.`;

export const TEMPLATES: ArduinoProject[] = [
  {
    id: 'dmx-basic',
    name: 'Basic DMX RGB Master',
    category: 'DMX',
    description: 'Control basic RGB Par lights using DmxSimple library.',
    code: `// Template: Basic DMX Master
#include <DmxSimple.h>

void setup() {
  DmxSimple.usePin(3);
  DmxSimple.maxChannel(512);
}

void loop() {
  // Simple RGB Fader for channel 1 (Red), 2 (Green), 3 (Blue)
  for (int i = 0; i < 255; i++) {
    DmxSimple.write(1, i);
    delay(10);
  }
}`
  },
  {
    id: 'midi-dj',
    name: 'USB MIDI Controller',
    category: 'Sound',
    description: 'Turns your Arduino into a basic DJ controller (Cues, Play, Jog).',
    code: `// Template: MIDI DJ Controller
void setup() {
  Serial.begin(31250); // Standard MIDI speed
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    midiMessage(0x90, 60, 127);
    delay(200);
  }
}

void midiMessage(byte status, byte data1, byte data2) {
  Serial.write(status);
  Serial.write(data1);
  Serial.write(data2);
}`
  }
];
