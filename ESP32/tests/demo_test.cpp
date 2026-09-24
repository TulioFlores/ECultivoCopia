#include "../espdesplegado/DemoController.h"
#include <assert.h>
#include <stdio.h>

int main() {
  DemoController d;
  assert(!d.enabled);
  assert(!d.arm(20, 21, true, true, 0));
  assert(!d.arm(-1, 30, true, true, 0));
  assert(!d.arm(20, 101, true, true, 0));
  assert(d.arm(20, 40, true, true, 0));
  assert(d.sample(0, true, 0) == -1);
  assert(d.sample(0, true, 1000) == -1);
  assert(d.sample(0, true, 2000) == -1);
  assert(d.count == 1);
  assert(d.sample(0, true, 5000) == -1);
  assert(d.sample(0, true, 10000) == 0);
  assert(d.sample(0, true, 15000) == 1);
  assert(d.sample(0, true, 20000) == 2);
  assert(d.sample(0, true, 25000) == 3);
  assert(d.sample(0, true, 30000) == -1);
  assert(d.sample(30, true, 35000) == -1);
  assert(d.sample(40, true, 40000) == -2);
  assert(d.sample(0, true, 45000) == -1);
  assert(d.sample(0, true, 50000) == -1);
  assert(d.sample(0, true, 55000) == 0);
  assert(d.sample(41, true, 60000) == -2);
  assert(d.next == -1);
  assert(d.sample(0, false, 65000) == -2 && !d.enabled);
  assert(d.arm(20, 40, false, true, 0));
  assert(d.sample(19, true, 0) == -1);
  assert(d.sample(21, true, 5000) == -1); // confirmation reset
  assert(d.sample(19, true, 10000) == -1);
  assert(d.sample(19, true, 15000) == -1);
  assert(d.sample(19, true, 20000) == 1); // skip water
  assert(d.sample(NAN, true, 25000) == -2 && !d.enabled);
  assert(d.arm(20, 40, true, false, 0));
  assert(d.sample(0, true, 300000) == -2 && !d.enabled);
  assert(d.arm(20, 40, true, false, UINT32_MAX - 1000));
  assert(!d.expired(1000)); // rollover safe
  d.stop(); assert(d.sample(0, true, 2000) == -1);
  puts("DemoController: all tests passed");
}
