#include <esp_timer.h>
#include <WiFi.h>
#include <NimBLEDevice.h>
#define MQTT_MAX_PACKET_SIZE 768
#include <PubSubClient.h>
#include <Preferences.h>
#include <Wire.h>
#include <BH1750.h>
#include <DHT.h>
#include <ModbusMaster.h>
#include "mbedtls/md.h"
#include <math.h>
#include "DemoController.h"

// -----------------------------------------------------------------------------
// MQTT Y RED
// -----------------------------------------------------------------------------
const char *MQTT_HOST = "206.81.15.229";
const uint16_t MQTT_PORT = 1883;
const char *MEASUREMENT_HMAC_SECRET =
    "afWDrW5m+2Xlw0/yrxuI0KayWGZu0UDGwnyeWIPIB8I=";

const unsigned long INTERVALO_DEFAULT_MS = 8000UL;
const unsigned long INTERVALO_MIN_MS = 5000UL;
const unsigned long INTERVALO_MAX_MS = 24UL * 60UL * 60UL * 1000UL;
const unsigned long DOSIS_MAX_MS = 120000UL;
const char *TOPIC_MEDICIONES = "cultivo/sensores";

// -----------------------------------------------------------------------------
// PINES DE SENSORES Y ACTUADORES
// -----------------------------------------------------------------------------
#define PIN_DHT 33
#define PIN_MQ135 32
#define PIN_LLUVIA 25
#define I2C_SDA 27
#define I2C_SCL 14
#define RXD2 16
#define TXD2 17

// Sensor capacitivo/resistivo de humedad con módulo AO/DO.
// AO debe ir a un pin ADC del ESP32. Alimentar el módulo con 3V3.
#define PIN_SENSOR_HUMEDAD 34
// Calibrar con lecturas reales: normalmente seco entrega un valor mayor.
const int SENSOR_HUMEDAD_SECO_ADC = 3000;
const int SENSOR_HUMEDAD_HUMEDO_ADC = 1300;

// Asignación lógica. En demostración todos los depósitos contienen solo agua.
// Verificar físicamente relés y mangueras antes de etiquetar los depósitos.
#define BOMBA_NORMAL 5 // B_NORMAL: agua / riego
#define BOMBA_P1 4     // B1: nitrógeno (N)
#define BOMBA_P2 18    // B2: fósforo (P)
#define BOMBA_P3 19    // B3: potasio (K)
#define BOMBA_P4 23    // B4: reserva, sin nutriente asignado
#define LED_WIFI 2

// -----------------------------------------------------------------------------
// INSTANCIAS
// -----------------------------------------------------------------------------
DHT dht(PIN_DHT, DHT11);
BH1750 lightMeter;
ModbusMaster node8in1;
WiFiClient espClient;
PubSubClient client(espClient);
Preferences preferences;

// -----------------------------------------------------------------------------
// UUIDs BLE
// -----------------------------------------------------------------------------
#define SERVICE_UUID "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define WIFI_LIST_CHAR_UUID "beb5483e-36e1-4688-b7f5-ea07361b26a8"
#define CREDENTIALS_CHAR_UUID "a14b6279-d6eb-460e-927f-5a81e3a9fa0b"
#define MAC_CHAR_UUID "c3a1b2d4-1234-5678-abcd-ef0123456789"

NimBLECharacteristic *pWifiListCharacteristic;
NimBLECharacteristic *pCredentialsCharacteristic;
NimBLECharacteristic *pMacCharacteristic;
NimBLEAdvertising *pAdvertising;

volatile bool intentarConexionWiFi = false;
String ssidDinamico = "";
String passDinamica = "";

// -----------------------------------------------------------------------------
// ESTADO
// -----------------------------------------------------------------------------
unsigned long ultimaMedicion = 0;
unsigned long intervaloActual = INTERVALO_DEFAULT_MS;
unsigned long intervaloSinDemo = INTERVALO_DEFAULT_MS;
DemoController demo;
long demoCommandId = 0;
void detenerDemo();
bool configurarDemo(const String &mensaje);
void evaluarDemo();
unsigned long finDosificacionRiego = 0;
unsigned long finDosificacionFertilizante = 0;
bool medicionPendiente = true;
bool wifiAnteriorConectado = false;
bool dosificandoRiego = false;
bool dosificandoFertilizante = false;
uint8_t pinFertilizanteActivo = 0;

struct SoilData {
  float humedad = 0.0f;
  float temperatura = 0.0f;
  float ph = 0.0f;
  uint16_t salinidad = 0;
  uint16_t conductividad = 0;
  uint16_t nitrogeno = 0;
  uint16_t fosforo = 0;
  uint16_t potasio = 0;
};

SoilData soil;
bool soilDisponible = false;
bool humedadAnalogicaDisponible = false;

// -----------------------------------------------------------------------------
// PREFERENCIAS
// -----------------------------------------------------------------------------
void guardarCredenciales(String ssid, String pass) {
  preferences.begin("wifi", false);
  preferences.putString("ssid", ssid);
  preferences.putString("pass", pass);
  preferences.end();
  Serial.println("Credenciales guardadas en flash.");
}

void cargarCredenciales() {
  preferences.begin("wifi", true);
  ssidDinamico = preferences.getString("ssid", "");
  passDinamica = preferences.getString("pass", "");
  preferences.end();
}

void cargarIntervalo() {
  preferences.begin("config", true);
  intervaloActual = preferences.getULong("intervalo_ms", INTERVALO_DEFAULT_MS);
  preferences.end();

  if (intervaloActual < INTERVALO_MIN_MS ||
      intervaloActual > INTERVALO_MAX_MS) {
    intervaloActual = INTERVALO_DEFAULT_MS;
  }

  Serial.println("Intervalo cargado: " + String(intervaloActual) + " ms");
}

void guardarIntervalo(unsigned long nuevoIntervalo) {
  preferences.begin("config", false);
  preferences.putULong("intervalo_ms", nuevoIntervalo);
  preferences.end();
}

// -----------------------------------------------------------------------------
// HMAC Y JSON
// -----------------------------------------------------------------------------
String hmacSha256Hex(const String &message) {
  byte hmac[32];
  char hex[65];
  const mbedtls_md_info_t *mdInfo =
      mbedtls_md_info_from_type(MBEDTLS_MD_SHA256);
  mbedtls_md_context_t ctx;

  mbedtls_md_init(&ctx);
  mbedtls_md_setup(&ctx, mdInfo, 1);
  mbedtls_md_hmac_starts(&ctx,
                         (const unsigned char *)MEASUREMENT_HMAC_SECRET,
                         strlen(MEASUREMENT_HMAC_SECRET));
  mbedtls_md_hmac_update(&ctx, (const unsigned char *)message.c_str(),
                         message.length());
  mbedtls_md_hmac_finish(&ctx, hmac);
  mbedtls_md_free(&ctx);

  for (int i = 0; i < 32; i++) {
    sprintf(hex + i * 2, "%02x", hmac[i]);
  }
  hex[64] = '\0';
  return String(hex);
}

String firmarPayloadMedicion(String payload, const String &timestampMs) {
  String signature = hmacSha256Hex(timestampMs + "." + payload);
  payload.remove(payload.length() - 1);
  payload += ",\"signature\":\"" + signature + "\"}";
  return payload;
}

String jsonFloatOrNull(float value, uint8_t decimals, bool valid = true) {
  if (!valid || isnan(value) || isinf(value)) {
    return "null";
  }
  return String(value, (unsigned int)decimals);
}

String jsonUIntOrNull(uint16_t value, bool valid) {
  return valid ? String(value) : String("null");
}

long extraerNumeroJson(const String &mensaje, const String &llave) {
  String patron = String("\"") + llave + "\"";
  int llaveIndex = mensaje.indexOf(patron);
  if (llaveIndex < 0) {
    return -1;
  }

  int dosPuntos = mensaje.indexOf(':', llaveIndex);
  if (dosPuntos < 0) {
    return -1;
  }

  int inicio = dosPuntos + 1;
  while (inicio < mensaje.length() &&
         (mensaje[inicio] == ' ' || mensaje[inicio] == '\t')) {
    inicio++;
  }

  int fin = inicio;
  while (fin < mensaje.length() && isDigit(mensaje[fin])) {
    fin++;
  }

  if (fin == inicio) {
    return -1;
  }
  return mensaje.substring(inicio, fin).toInt();
}

// -----------------------------------------------------------------------------
// CONFIGURACION DEL INTERVALO POR MQTT
// -----------------------------------------------------------------------------
void publicarEstadoConfig(const String &estado, const String &detalle = "") {
  if (!client.connected() || WiFi.status() != WL_CONNECTED) {
    return;
  }

  String topic = "cultivo/config/ack/" + WiFi.macAddress();
  String payload = "{\"estado\":\"" + estado + "\",\"intervalo_ms\":" +
                   String(intervaloActual);
  payload += ",\"demo_id\":" + String(demoCommandId) +
             ",\"demo_activa\":" + String(demo.enabled ? 1 : 0);
  if (detalle.length() > 0) {
    payload += ",\"detalle\":\"" + detalle + "\"";
  }
  payload += "}";
  client.publish(topic.c_str(), payload.c_str());
}

void aplicarConfiguracion(const String &mensaje) {
  if (configurarDemo(mensaje)) return;
  long intervaloMs = extraerNumeroJson(mensaje, "intervalo_ms");
  long intervaloSegundos = extraerNumeroJson(mensaje, "intervalo_segundos");

  if (intervaloMs < 0 && intervaloSegundos >= 0) {
    intervaloMs = intervaloSegundos * 1000L;
  }

  if (intervaloMs < 0) {
    Serial.println("Configuracion ignorada: falta intervalo_ms");
    publicarEstadoConfig("error", "falta_intervalo");
    return;
  }

  unsigned long nuevoIntervalo = (unsigned long)intervaloMs;
  if (nuevoIntervalo < INTERVALO_MIN_MS ||
      nuevoIntervalo > INTERVALO_MAX_MS) {
    Serial.println("Configuracion ignorada: intervalo fuera de rango");
    publicarEstadoConfig("error", "intervalo_fuera_de_rango");
    return;
  }

  if (demo.enabled) intervaloSinDemo = nuevoIntervalo;
  else intervaloActual = nuevoIntervalo;
  guardarIntervalo(nuevoIntervalo);
  medicionPendiente = true;
  ultimaMedicion = millis();

  Serial.println("Nuevo intervalo: " + String(intervaloActual) + " ms");
  publicarEstadoConfig("ok");
}

// -----------------------------------------------------------------------------
// LECTURA MODBUS
// -----------------------------------------------------------------------------
bool leerSensorSuelo() {
  uint8_t result = node8in1.readHoldingRegisters(0x0000, 8);
  if (result != node8in1.ku8MBSuccess) {
    soilDisponible = false;
    Serial.println("Error leyendo sensor de suelo. Modbus rc=" +
                   String(result));
    return false;
  }

  soil.humedad = node8in1.getResponseBuffer(0) / 10.0f;
  soil.temperatura = node8in1.getResponseBuffer(1) / 10.0f;
  soil.salinidad = node8in1.getResponseBuffer(2);
  soil.conductividad = node8in1.getResponseBuffer(3);
  soil.ph = node8in1.getResponseBuffer(4) / 10.0f;
  soil.nitrogeno = node8in1.getResponseBuffer(5);
  soil.fosforo = node8in1.getResponseBuffer(6);
  soil.potasio = node8in1.getResponseBuffer(7);
  soilDisponible = true;
  return true;
}

// -----------------------------------------------------------------------------
// CONTROL DE ACTUADORES
// -----------------------------------------------------------------------------
// El apagado no depende del loop (MQTT, WiFi o Modbus pueden bloquearlo).
esp_timer_handle_t temporizadorRiego = nullptr;
bool riegoManualDosificado = false;
void apagarRiegoPorTiempo(void *) { digitalWrite(BOMBA_NORMAL, LOW); }

bool prepararTemporizador(esp_timer_handle_t &timer, esp_timer_cb_t callback,
                         void *argumento, unsigned long duracionMs) {
  if (!timer) {
    esp_timer_create_args_t args = {};
    args.callback = callback;
    args.arg = argumento;
    args.dispatch_method = ESP_TIMER_TASK;
    args.name = "dosificacion";
    if (esp_timer_create(&args, &timer) != ESP_OK) return false;
  }
  esp_timer_stop(timer);
  return esp_timer_start_once(timer, (uint64_t)duracionMs * 1000ULL) == ESP_OK;
}

esp_timer_handle_t temporizadoresFertilizante[4] = {};
void apagarFertilizantePorTiempo(void *pin) {
  digitalWrite((uint8_t)(uintptr_t)pin, LOW);
}

void controlarBombaNormal(bool encendida) {
  pinMode(BOMBA_NORMAL, OUTPUT);
  // Relay suelto con transistor NPN: HIGH energiza la bobina.
  digitalWrite(BOMBA_NORMAL, encendida ? HIGH : LOW);
}

void controlarBombaPeristaltica(uint8_t pin, bool encendida) {
  pinMode(pin, OUTPUT);
  digitalWrite(pin, encendida ? HIGH : LOW);
}

void detenerDosificacionRiego() {
  if (temporizadorRiego) esp_timer_stop(temporizadorRiego);
  dosificandoRiego = false;
  finDosificacionRiego = 0;
  controlarBombaNormal(false);
  Serial.println("Dosificacion de riego detenida.");
}

int leerHumedadAnalogicaPorcentaje() {
  // Promediar varias muestras reduce ruido del módulo y evita publicar
  // cambios bruscos que confundan al modelo.
  long acumulado = 0;
  for (int i = 0; i < 8; i++) {
    acumulado += analogRead(PIN_SENSOR_HUMEDAD);
    delay(3);
  }
  int lectura = (int)(acumulado / 8);
  int porcentaje = map(lectura, SENSOR_HUMEDAD_SECO_ADC,
                       SENSOR_HUMEDAD_HUMEDO_ADC, 0, 100);
  porcentaje = constrain(porcentaje, 0, 100);

  Serial.println("Humedad analogica: ADC=" + String(lectura) +
                 " (" + String(porcentaje) + "%)");
  return porcentaje;
}

void iniciarDosificacionRiego(unsigned long duracionMs) {
  if (duracionMs == 0 || duracionMs > DOSIS_MAX_MS) {
    Serial.println("Dosificacion ignorada: duracion fuera de rango");
    return;
  }

  if (dosificandoRiego) {
    Serial.println("Dosificacion rechazada: riego ocupado");
    return;
  }
  riegoManualDosificado = true;
  if (!prepararTemporizador(temporizadorRiego, apagarRiegoPorTiempo, nullptr, duracionMs)) {
    detenerDosificacionRiego();
    Serial.println("Error de temporizador: bomba apagada");
    return;
  }
  dosificandoRiego = true;
  finDosificacionRiego = millis() + duracionMs;
  controlarBombaNormal(true);
  Serial.println("Dosificando riego por " + String(duracionMs) + " ms");
}

void detenerDosificacionFertilizante() {
  if (pinFertilizanteActivo != 0) {
    const uint8_t pines[] = {BOMBA_P1, BOMBA_P2, BOMBA_P3, BOMBA_P4};
    for (int i = 0; i < 4; i++) {
      if (pines[i] == pinFertilizanteActivo && temporizadoresFertilizante[i])
        esp_timer_stop(temporizadoresFertilizante[i]);
    }
    controlarBombaPeristaltica(pinFertilizanteActivo, false);
  }
  dosificandoFertilizante = false;
  pinFertilizanteActivo = 0;
  finDosificacionFertilizante = 0;
}

void iniciarDosificacionFertilizante(uint8_t canal, unsigned long duracionMs) {
  if (duracionMs == 0 || duracionMs > DOSIS_MAX_MS || canal < 1 || canal > 4) {
    Serial.println("Fertilizacion ignorada: canal o duracion fuera de rango");
    return;
  }

  const uint8_t pines[] = {BOMBA_P1, BOMBA_P2, BOMBA_P3, BOMBA_P4};
  if (dosificandoFertilizante) {
    Serial.println("Dosificacion rechazada: fertilizante ocupado");
    return;
  }
  detenerDosificacionFertilizante();
  pinFertilizanteActivo = pines[canal - 1];
  if (!prepararTemporizador(temporizadoresFertilizante[canal - 1],
      apagarFertilizantePorTiempo, (void *)(uintptr_t)pinFertilizanteActivo, duracionMs)) {
    detenerDosificacionFertilizante();
    return;
  }
  controlarBombaPeristaltica(pinFertilizanteActivo, true);
  finDosificacionFertilizante = millis() + duracionMs;
  dosificandoFertilizante = true;
  Serial.println("Dosificando fertilizante canal " + String(canal) +
                 " por " + String(duracionMs) + " ms");
}

void apagarBombasDemo() {
  detenerDosificacionRiego();
  detenerDosificacionFertilizante();
  const uint8_t pines[] = {BOMBA_P1, BOMBA_P2, BOMBA_P3, BOMBA_P4};
  for (int i = 0; i < 4; i++) {
    if (temporizadoresFertilizante[i]) esp_timer_stop(temporizadoresFertilizante[i]);
    controlarBombaPeristaltica(pines[i], false);
  }
}

void detenerDemo() {
  bool estabaActiva = demo.enabled;
  demo.stop();
  apagarBombasDemo();
  if (estabaActiva) intervaloActual = intervaloSinDemo;
  publicarEstadoConfig("ok", "demo_detenida");
}

bool configurarDemo(const String &mensaje) {
  long activar = extraerNumeroJson(mensaje, "demo_activa");
  if (activar < 0) return false;
  long id = extraerNumeroJson(mensaje, "demo_id");
  // QoS redelivery must not restart a sequence or extend its lifetime.
  if (id > 0 && id == demoCommandId) { publicarEstadoConfig("ok"); return true; }
  detenerDemo();
  demoCommandId = id;
  if (activar == 0) { publicarEstadoConfig("ok"); return true; }
  long bajo = extraerNumeroJson(mensaje, "demo_baja");
  long alto = extraerNumeroJson(mensaje, "demo_alta");
  if (activar != 1 || id <= 0 || !demo.arm(bajo, alto,
        extraerNumeroJson(mensaje, "demo_riego") == 1,
        extraerNumeroJson(mensaje, "demo_npk") == 1, millis())) {
    publicarEstadoConfig("error", "umbrales_invalidos"); return true;
  }
  intervaloSinDemo = intervaloActual;
  intervaloActual = DemoController::intervalMs;
  medicionPendiente = true;
  publicarEstadoConfig("ok", "demo_armada");
  return true;
}

void evaluarDemo() {
  if (!demo.enabled) return;
  int accion = demo.sample(soil.humedad, soilDisponible, millis());
  if (!demo.enabled) {
    // sample() disarmed on sensor failure/timeout: restore explicitly.
    intervaloActual = intervaloSinDemo;
    detenerDemo(); return;
  }
  if (accion == -2) apagarBombasDemo();
  if (accion >= 0) {
    apagarBombasDemo();
    if (accion == 0) iniciarDosificacionRiego(DemoController::pulseMs);
    else iniciarDosificacionFertilizante(accion, DemoController::pulseMs);
  }
}

void procesarComandoActuador(const String &mensaje) {
  if (mensaje == "B_NORMAL_ON") {
    if (dosificandoRiego) return;
    if (temporizadorRiego) esp_timer_stop(temporizadorRiego);
    riegoManualDosificado = false;
    dosificandoRiego = false;
    controlarBombaNormal(true);
  } else if (mensaje == "B_NORMAL_OFF") {
    detenerDosificacionRiego();
  } else if (mensaje == "B1_ON") {
    if (dosificandoFertilizante && pinFertilizanteActivo == BOMBA_P1) return;
    if (temporizadoresFertilizante[0]) esp_timer_stop(temporizadoresFertilizante[0]);
    controlarBombaPeristaltica(BOMBA_P1, true);
  } else if (mensaje == "B1_OFF") {
    if (pinFertilizanteActivo == BOMBA_P1) detenerDosificacionFertilizante();
    controlarBombaPeristaltica(BOMBA_P1, false);
  } else if (mensaje == "B2_ON") {
    if (dosificandoFertilizante && pinFertilizanteActivo == BOMBA_P2) return;
    if (temporizadoresFertilizante[1]) esp_timer_stop(temporizadoresFertilizante[1]);
    controlarBombaPeristaltica(BOMBA_P2, true);
  } else if (mensaje == "B2_OFF") {
    if (pinFertilizanteActivo == BOMBA_P2) detenerDosificacionFertilizante();
    controlarBombaPeristaltica(BOMBA_P2, false);
  } else if (mensaje == "B3_ON") {
    if (dosificandoFertilizante && pinFertilizanteActivo == BOMBA_P3) return;
    if (temporizadoresFertilizante[2]) esp_timer_stop(temporizadoresFertilizante[2]);
    controlarBombaPeristaltica(BOMBA_P3, true);
  } else if (mensaje == "B3_OFF") {
    if (pinFertilizanteActivo == BOMBA_P3) detenerDosificacionFertilizante();
    controlarBombaPeristaltica(BOMBA_P3, false);
  } else if (mensaje == "B4_ON") {
    if (dosificandoFertilizante && pinFertilizanteActivo == BOMBA_P4) return;
    if (temporizadoresFertilizante[3]) esp_timer_stop(temporizadoresFertilizante[3]);
    controlarBombaPeristaltica(BOMBA_P4, true);
  } else if (mensaje == "B4_OFF") {
    if (pinFertilizanteActivo == BOMBA_P4) detenerDosificacionFertilizante();
    controlarBombaPeristaltica(BOMBA_P4, false);
  }
}

bool procesarDosificacionActuador(const String &mensaje) {
  if (mensaje.indexOf("\"accion\":\"DOSIFICAR_RIEGO\"") < 0) {
    return false;
  }

  long duracionMs = extraerNumeroJson(mensaje, "duracion_ms");
  if (duracionMs < 0) {
    Serial.println("Dosificacion ignorada: falta duracion_ms");
    return true;
  }

  iniciarDosificacionRiego((unsigned long)duracionMs);
  return true;
}

bool procesarDosificacionFertilizante(const String &mensaje) {
  if (mensaje.indexOf("\"accion\":\"DOSIFICAR_FERTILIZANTE\"") < 0) {
    return false;
  }

  long canal = extraerNumeroJson(mensaje, "canal");
  long duracionMs = extraerNumeroJson(mensaje, "duracion_ms");
  iniciarDosificacionFertilizante((uint8_t)canal, (unsigned long)duracionMs);
  return true;
}

// -----------------------------------------------------------------------------
// CALLBACKS BLE
// -----------------------------------------------------------------------------
class ServerCallbacks : public NimBLEServerCallbacks {
  void onConnect(NimBLEServer *pServer) {
    Serial.println(">>> Cliente BLE conectado");
  }

  void onDisconnect(NimBLEServer *pServer) {
    Serial.println(">>> Cliente BLE desconectado. Reiniciando advertising...");
    pAdvertising->start();
  }
};

class CallbacksCredenciales : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *pCharacteristic,
               NimBLEConnInfo &connInfo) override {
    std::string value = pCharacteristic->getValue();
    if (value.length() == 0) {
      Serial.println("ERROR: datos vacios");
      return;
    }

    String datos = String(value.c_str());
    int separador = datos.indexOf(',');
    if (separador <= 0) {
      Serial.println("Formato incorrecto. Debe ser: SSID,PASSWORD");
      return;
    }

    ssidDinamico = datos.substring(0, separador);
    passDinamica = datos.substring(separador + 1);
    ssidDinamico.trim();
    passDinamica.trim();

    Serial.println("Nuevas credenciales recibidas: " + ssidDinamico);
    guardarCredenciales(ssidDinamico, passDinamica);
    pAdvertising->stop();
    intentarConexionWiFi = true;
  }
};

// -----------------------------------------------------------------------------
// CALLBACK MQTT
// -----------------------------------------------------------------------------
void mqttCallback(char *topic, byte *payload, unsigned int length) {
  String mensaje;
  mensaje.reserve(length + 1);
  for (unsigned int i = 0; i < length; i++) {
    mensaje += (char)payload[i];
  }

  String topicoStr = String(topic);
  String mac = WiFi.macAddress();
  String topicBomba = "cultivo/bomba/" + mac;
  String topicActuadores = "cultivo/actuadores/" + mac;
  String topicLed = "cultivo/led/" + mac;
  String topicConfig = "cultivo/config/" + mac;

  Serial.println("MQTT recibido [" + topicoStr + "]: " + mensaje);

  if (topicoStr == topicConfig || topicoStr == "cultivo/config/todos") {
    aplicarConfiguracion(mensaje);
    return;
  }

  // Manual control always cancels the local automatic sequence first.
  if (demo.enabled && (topicoStr == topicBomba || topicoStr == topicActuadores)) detenerDemo();

  if (topicoStr == topicBomba) {
    // El backend publica {"bomba":"ON"} o {"bomba":"OFF"}.
    if (mensaje.indexOf("\"bomba\":\"ON\"") >= 0 || mensaje == "ON") {
      if (!riegoManualDosificado && !dosificandoRiego) controlarBombaNormal(true);
    } else if (mensaje.indexOf("\"bomba\":\"OFF\"") >= 0 ||
               mensaje == "OFF") {
      detenerDosificacionRiego();
    } else {
      procesarComandoActuador(mensaje);
    }
    return;
  }

  if (topicoStr == topicActuadores) {
    if (procesarDosificacionFertilizante(mensaje)) {
      return;
    }
    if (procesarDosificacionActuador(mensaje)) {
      return;
    }
    procesarComandoActuador(mensaje);
    return;
  }

  if (topicoStr == topicLed) {
    if (mensaje == "ON") {
      digitalWrite(LED_WIFI, HIGH);
    } else if (mensaje == "OFF") {
      digitalWrite(LED_WIFI, LOW);
    }
  }
}

// -----------------------------------------------------------------------------
// PUBLICACION DE MEDICIONES
// -----------------------------------------------------------------------------
void publicarMedicion() {
  if (!client.connected()) {
    return;
  }

  leerSensorSuelo();
  // El sensor nuevo conserva el nombre de variable del sistema: hum_tierra.
  // El modelo ML recibe este porcentaje y decide si debe regar.
  soil.humedad = leerHumedadAnalogicaPorcentaje();
  humedadAnalogicaDisponible = true;
  // En esta versión el riego automático lo decide exclusivamente el modelo ML.
  // No se ejecuta la regla local de demostración del firmware.

  float temperaturaAire = dht.readTemperature();
  float humedadAire = dht.readHumidity();
  float luz = lightMeter.readLightLevel();
  if (luz < 0) {
    luz = NAN;
  }

  String timestampMs = String(millis());
  String payload = "{";
  payload += "\"mac_address\":\"" + WiFi.macAddress() + "\",";
  payload += "\"temp_aire\":" + jsonFloatOrNull(temperaturaAire, 1) + ",";
  payload += "\"hum_aire\":" + jsonFloatOrNull(humedadAire, 1) + ",";
  payload += "\"hum_tierra\":" +
             jsonFloatOrNull(soil.humedad, 1, humedadAnalogicaDisponible) + ",";
  payload += "\"temp_tierra\":" +
             jsonFloatOrNull(soil.temperatura, 1, soilDisponible) + ",";
  payload += "\"luz\":" + jsonFloatOrNull(luz, 0) + ",";
  payload += "\"lluvia\":" + String(analogRead(PIN_LLUVIA)) + ",";
  payload += "\"gas\":" + String(analogRead(PIN_MQ135)) + ",";
  payload += "\"ph\":" + jsonFloatOrNull(soil.ph, 1, soilDisponible) + ",";
  payload += "\"salinidad\":" +
             jsonUIntOrNull(soil.salinidad, soilDisponible) + ",";
  payload += "\"conductividad\":" +
             jsonUIntOrNull(soil.conductividad, soilDisponible) + ",";
  payload += "\"nitrogeno\":" +
             jsonUIntOrNull(soil.nitrogeno, soilDisponible) + ",";
  payload += "\"fosforo\":" +
             jsonUIntOrNull(soil.fosforo, soilDisponible) + ",";
  payload += "\"potasio\":" +
             jsonUIntOrNull(soil.potasio, soilDisponible) + ",";
  payload += "\"timestamp_ms\":" + timestampMs + "}";

  // El backend valida esta firma antes de guardar la medicion.
  payload = firmarPayloadMedicion(payload, timestampMs);

  bool publicado = client.publish(TOPIC_MEDICIONES, payload.c_str());
  Serial.println(String(publicado ? "OK" : "ERROR") +
                 " publicando medicion. Bytes: " + String(payload.length()));

  if (publicado) {
    ultimaMedicion = millis();
    medicionPendiente = false;
    Serial.println(payload);
  } else {
    medicionPendiente = true;
    delay(1000);
  }
}

// -----------------------------------------------------------------------------
// SETUP
// -----------------------------------------------------------------------------
void setup() {
  Serial.begin(115200);
  delay(500);

  // El payload completo supera el limite predeterminado de 256 bytes.
  client.setBufferSize(768);
  client.setKeepAlive(60);
  client.setServer(MQTT_HOST, MQTT_PORT);
  client.setCallback(mqttCallback);

  pinMode(PIN_SENSOR_HUMEDAD, INPUT);
  analogReadResolution(12);
  controlarBombaNormal(false);
  controlarBombaPeristaltica(BOMBA_P1, false);
  controlarBombaPeristaltica(BOMBA_P2, false);
  controlarBombaPeristaltica(BOMBA_P3, false);
  controlarBombaPeristaltica(BOMBA_P4, false);
  pinMode(LED_WIFI, OUTPUT);
  digitalWrite(LED_WIFI, LOW);

  Wire.begin(I2C_SDA, I2C_SCL);
  dht.begin();
  if (!lightMeter.begin(BH1750::CONTINUOUS_HIGH_RES_MODE)) {
    Serial.println("Advertencia: no se detecto el BH1750");
  }
  Serial2.begin(9600, SERIAL_8N1, RXD2, TXD2);
  node8in1.begin(1, Serial2);

  cargarIntervalo();
  cargarCredenciales();
  if (ssidDinamico.length() > 0) {
    Serial.println("Credenciales en flash: " + ssidDinamico);
    intentarConexionWiFi = true;
  } else {
    Serial.println("Sin credenciales. Esperando configuracion por BLE...");
  }

  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false);
  WiFi.disconnect();
  delay(200);

  int n = WiFi.scanNetworks();
  String wifiList = (n == 0) ? "Sin redes" : "";
  for (int i = 0; i < n; i++) {
    if (i > 0) {
      wifiList += ",";
    }
    wifiList += WiFi.SSID(i);
  }
  WiFi.scanDelete();

  String macAddress = WiFi.macAddress();
  Serial.println("MAC del dispositivo: " + macAddress);

  NimBLEDevice::init("ECultivo-Node");
  NimBLEServer *pServer = NimBLEDevice::createServer();
  pServer->setCallbacks(new ServerCallbacks());
  NimBLEService *pService = pServer->createService(SERVICE_UUID);

  pWifiListCharacteristic =
      pService->createCharacteristic(WIFI_LIST_CHAR_UUID,
                                      NIMBLE_PROPERTY::READ);
  pWifiListCharacteristic->setValue(wifiList.c_str());

  pCredentialsCharacteristic = pService->createCharacteristic(
      CREDENTIALS_CHAR_UUID,
      NIMBLE_PROPERTY::WRITE | NIMBLE_PROPERTY::WRITE_NR);
  pCredentialsCharacteristic->setCallbacks(new CallbacksCredenciales());

  pMacCharacteristic =
      pService->createCharacteristic(MAC_CHAR_UUID, NIMBLE_PROPERTY::READ);
  pMacCharacteristic->setValue(macAddress.c_str());
  pService->start();

  pAdvertising = NimBLEDevice::getAdvertising();
  pAdvertising->setName("ECultivo-Node");
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->start();

  Serial.println("BLE activo. Listo.");
}

// -----------------------------------------------------------------------------
// LOOP
// -----------------------------------------------------------------------------
void loop() {
  if (demo.enabled && (demo.expired(millis()) || WiFi.status() != WL_CONNECTED || !client.connected() || intentarConexionWiFi)) detenerDemo();
  if (WiFi.status() != WL_CONNECTED && wifiAnteriorConectado) {
    wifiAnteriorConectado = false;
    medicionPendiente = true;
    pAdvertising->start();
    Serial.println("Conexion WiFi perdida. BLE disponible para reconfigurar.");
  }

  if (WiFi.status() == WL_CONNECTED && !wifiAnteriorConectado) {
    wifiAnteriorConectado = true;
    pAdvertising->stop();
    Serial.println("WiFi conectado. BLE detenido durante la operacion.");
  }

  if (intentarConexionWiFi) {
    intentarConexionWiFi = false;
    WiFi.disconnect(true);
    WiFi.mode(WIFI_STA);
    delay(300);

    Serial.print("Conectando a: " + ssidDinamico + " .");
    WiFi.begin(ssidDinamico.c_str(), passDinamica.c_str());

    int intentos = 0;
    while (WiFi.status() != WL_CONNECTED && intentos < 30) {
      delay(500);
      Serial.print(".");
      intentos++;
    }

    if (WiFi.status() == WL_CONNECTED) {
      wifiAnteriorConectado = true;
      Serial.println("\nWiFi conectado. IP: " +
                     WiFi.localIP().toString());
      Serial.println("Broker MQTT: " + String(MQTT_HOST) + ":" +
                     String(MQTT_PORT));
      pAdvertising->stop();
    } else {
      wifiAnteriorConectado = false;
      Serial.println("\nFallo WiFi. Envia nuevas credenciales por BLE.");
      pAdvertising->start();
    }
  }

  if (WiFi.status() == WL_CONNECTED) {
    if (!client.connected()) {
      Serial.print("Conectando a MQTT... ");
      String clientId = "ESP32_ECultivo_" + WiFi.macAddress();
      if (client.connect(clientId.c_str())) {
        Serial.println("MQTT conectado: " + clientId);

        String topicBomba = "cultivo/bomba/" + WiFi.macAddress();
        String topicActuadores = "cultivo/actuadores/" + WiFi.macAddress();
        String topicLed = "cultivo/led/" + WiFi.macAddress();
        String topicConfig = "cultivo/config/" + WiFi.macAddress();

        bool suscripcionesOk = true;
        suscripcionesOk &= client.subscribe(topicBomba.c_str());
        suscripcionesOk &= client.subscribe(topicActuadores.c_str());
        suscripcionesOk &= client.subscribe(topicLed.c_str());
        suscripcionesOk &= client.subscribe(topicConfig.c_str());
        suscripcionesOk &= client.subscribe("cultivo/config/todos");

        Serial.println(suscripcionesOk
                           ? "Suscripciones MQTT activas"
                           : "Error en una suscripcion MQTT");

        medicionPendiente = true;
        publicarEstadoConfig("conectado");
      } else {
        Serial.println("Fallo MQTT rc=" + String(client.state()));
        delay(4000);
      }
    }
    client.loop();
  }

  unsigned long ahora = millis();
  if (client.connected() &&
      (medicionPendiente || ahora - ultimaMedicion >= intervaloActual)) {
    publicarMedicion();
  }

  if (dosificandoRiego && (long)(ahora - finDosificacionRiego) >= 0) {
    detenerDosificacionRiego();
  }

  if (dosificandoFertilizante &&
      (long)(ahora - finDosificacionFertilizante) >= 0) {
    detenerDosificacionFertilizante();
  }

  digitalWrite(LED_WIFI, (WiFi.status() == WL_CONNECTED) ? HIGH : LOW);
}


