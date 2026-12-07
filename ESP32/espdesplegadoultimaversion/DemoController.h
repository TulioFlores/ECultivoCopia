#pragma once
#include <stdint.h>
#include <math.h>

// No persistent arming. A restart always leaves the demonstration OFF.
class DemoController {
 public:
  static const uint32_t intervalMs = 5000;
  static const uint32_t pulseMs = 2000;
  static const uint32_t sessionMs = 300000;
  bool enabled = false;
  bool water = false, nutrients = false;
  uint32_t started = 0;
  uint32_t lastSample = 0;
  bool hasSample = false;
  float low = 0, high = 0;
  int count = 0, next = -1;
  bool waitingWet = false;

  bool arm(float lower, float upper, bool irrigation, bool fertilizer, uint32_t now) {
    if (!isfinite(lower) || !isfinite(upper) || lower < 0 || upper > 100 || upper - lower < 2) return false;
    enabled = true; low = lower; high = upper;
    water = irrigation; nutrients = fertilizer;
    started = now; count = 0; next = -1; waitingWet = false; hasSample = false;
    return true;
  }
  void stop() { enabled = false; count = 0; next = -1; }
  bool expired(uint32_t now) const { return enabled && uint32_t(now - started) >= sessionMs; }
  // -2: stop pumps; -1: no action; 0: water; 1,2,3: N,P,K.
  // Called ONLY for a fresh sensor acquisition, never cached telemetry.
  int sample(float humidity, bool valid, uint32_t now) {
    if (!enabled) return -1;
    if (expired(now) || !valid || !isfinite(humidity) || humidity < 0 || humidity > 100) {
      stop(); return -2;
    }
    if (humidity >= high) {
      count = 0; next = -1; waitingWet = false;
      return -2;
    }
    // Publish retries must not count as rapid confirmations or advance pumps.
    if (hasSample && uint32_t(now - lastSample) < intervalMs) return -1;
    lastSample = now; hasSample = true;
    if (waitingWet) return -1;
    if (next < 0) {
      count = humidity <= low ? count + 1 : 0;
      if (count < 3) return -1;
      count = 0;
      next = water ? 0 : nutrients ? 1 : -1;
      if (next < 0) return -1;
    }
    int action = next;
    next = action == 0 ? (nutrients ? 1 : -1) : action < 3 ? action + 1 : -1;
    if (next < 0) waitingWet = true;
    return action;
  }
};
