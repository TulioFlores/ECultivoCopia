#include <esp_timer.h>
#include "mbedtls/md.h"
#include <ESPmDNS.h>
#include <NimBLEDevice.h>
#include <Preferences.h>
#define MQTT_MAX_PACKET_SIZE 768
#include <PubSubClient.h>
#include <WiFi.h>


#define LED_WIFI 2
#define BOMBA_NORMAL 5 // B_NORMAL: agua / riego. Esta variante no controla B1-B4.

WiFiClient espClient;
PubSubClient client(espClient);
Preferences preferences;
const char *MEASUREMENT_HMAC_SECRET =
    "afWDrW5m+2Xlw0/yrxuI0KayWGZu0UDGwnyeWIPIB8I=";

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

String hmacSha256Hex(const String &message) {
  byte hmac[32];
  char hex[65];
  const mbedtls_md_info_t *mdInfo =
      mbedtls_md_info_from_type(MBEDTLS_MD_SHA256);
  mbedtls_md_context_t ctx;

  mbedtls_md_init(&ctx);
  mbedtls_md_setup(&ctx, mdInfo, 1);
  mbedtls_md_hmac_starts(&ctx, (const unsigned char *)MEASUREMENT_HMAC_SECRET,
                         strlen(MEASUREMENT_HMAC_SECRET));
  mbedtls_md_hmac_update(&ctx, (const unsigned char *)message.c_str(),
                         message.length());
  mbedtls_md_hmac_finish(&ctx, hmac);
  mbedtls_md_free(&ctx);

  for (int i = 0; i < 32; i++) {
    sprintf(hex + (i * 2), "%02x", hmac[i]);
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

// ─── Preferencias ────────────────────────────────────────────────────────────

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

// ─── Buscar broker por mDNS ──────────────────────────────────────────────────

bool conectarMQTTporMDNS() {
  Serial.println("Buscando servicio mDNS 'ecultivo'...");
  Serial.println("IP del ESP32: " + WiFi.localIP().toString());
  Serial.println("Gateway: " + WiFi.gatewayIP().toString());

  int n = MDNS.queryService("mqtt", "tcp");
  Serial.println("Servicios encontrados: " + String(n));

  if (n == 0) {
    Serial.println("❌ No se encontró ningún broker MQTT en la red");
    return false;
  }

  for (int i = 0; i < n; i++) {
    String host = MDNS.hostname(i);
    IPAddress ip = MDNS.queryHost(host);
    uint16_t puerto = MDNS.port(i);

    Serial.println("--- Servicio [" + String(i) + "] ---");
    Serial.println("  hostname: " + host);
    Serial.println("  IP: " + ip.toString());
    Serial.println("  Puerto: " + String(puerto));

    if (host.indexOf("ecultivo") >= 0) {
      Serial.println("✅ Broker 'ecultivo' encontrado!");
      client.setServer(ip, puerto);
      return true;
    }
  }

  Serial.println("⚠️ Usando primer resultado");
  IPAddress ip = MDNS.queryHost(MDNS.hostname(0));
  client.setServer(ip, MDNS.port(0));
  return true;
}

// ─── Callbacks BLE ───────────────────────────────────────────────────────────

class ServerCallbacks : public NimBLEServerCallbacks {
  void onConnect(NimBLEServer *pServer) {
    Serial.println(">>> Cliente BLE conectado");
  }
  void onDisconnect(NimBLEServer *pServer) {
    Serial.println(">>> Cliente BLE desconectado — reiniciando advertising...");
    pAdvertising->start();
  }
};

class CallbacksCredenciales : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *pCharacteristic,
               NimBLEConnInfo &connInfo) override {
    std::string value = pCharacteristic->getValue();
    if (value.length() == 0) {
      Serial.println("ERROR: datos vacíos");
      return;
    }

    String datos = String(value.c_str());
    int sep = datos.indexOf(',');
    if (sep <= 0) {
      Serial.println("Formato incorrecto. Debe ser: SSID,PASSWORD");
      return;
    }

    ssidDinamico = datos.substring(0, sep);
    passDinamica = datos.substring(sep + 1);
    ssidDinamico.trim();
    passDinamica.trim();

    Serial.println("Nuevas credenciales recibidas: " + ssidDinamico);
    guardarCredenciales(ssidDinamico, passDinamica);

    pAdvertising->stop();
    intentarConexionWiFi = true;
  }
};

// ─── Setup ───────────────────────────────────────────────────────────────────

unsigned long tiempoAnterior = 0;
const unsigned long intervalo = 900000UL;
const unsigned long DOSIS_MAX_MS = 120000UL;
unsigned long finDosificacionRiego = 0;
bool medicionPendiente = true;
bool dosificandoRiego = false;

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

void controlarBombaNormal(bool encendida) {
  pinMode(BOMBA_NORMAL, OUTPUT);
  digitalWrite(BOMBA_NORMAL, encendida ? HIGH : LOW);
  Serial.println(encendida ? "BOMBA_NORMAL GPIO 5 HIGH" : "BOMBA_NORMAL GPIO 5 LOW");
}

void detenerDosificacionRiego() {
  if (temporizadorRiego) esp_timer_stop(temporizadorRiego);
  dosificandoRiego = false;
  finDosificacionRiego = 0;
  controlarBombaNormal(false);
  Serial.println("Dosificacion de riego detenida.");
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

void procesarComandoActuador(const String &mensaje) {
  if (mensaje == "B_NORMAL_ON") {
    if (dosificandoRiego) return;
    if (temporizadorRiego) esp_timer_stop(temporizadorRiego);
    riegoManualDosificado = false;
    dosificandoRiego = false;
    controlarBombaNormal(true);
  } else if (mensaje == "B_NORMAL_OFF") {
    detenerDosificacionRiego();
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);

  // El payload firmado supera el búfer MQTT predeterminado de 256 bytes.
  client.setBufferSize(768);
  client.setKeepAlive(60);

  pinMode(LED_WIFI, OUTPUT);
  controlarBombaNormal(false);

  cargarCredenciales();
  if (ssidDinamico.length() > 0) {
    Serial.println("Credenciales en flash: " + ssidDinamico);
    intentarConexionWiFi = true;
  } else {
    Serial.println("Sin credenciales. Esperando por BLE...");
  }

  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  delay(200);

  int n = WiFi.scanNetworks();
  String wifiList = (n == 0) ? "Sin redes" : "";
  for (int i = 0; i < n; i++) {
    if (i > 0)
      wifiList += ",";
    wifiList += WiFi.SSID(i);
  }
  WiFi.scanDelete();

  // MAC antes de iniciar BLE
  String macAddress = WiFi.macAddress();
  Serial.println("MAC del dispositivo: " + macAddress);

  NimBLEDevice::init("ECultivo-Node");
  NimBLEServer *pServer = NimBLEDevice::createServer();
  pServer->setCallbacks(new ServerCallbacks());

  NimBLEService *pService = pServer->createService(SERVICE_UUID);

  pWifiListCharacteristic = pService->createCharacteristic(
      WIFI_LIST_CHAR_UUID, NIMBLE_PROPERTY::READ);
  pWifiListCharacteristic->setValue(wifiList.c_str());

  pCredentialsCharacteristic = pService->createCharacteristic(
      CREDENTIALS_CHAR_UUID,
      NIMBLE_PROPERTY::WRITE | NIMBLE_PROPERTY::WRITE_NR);
  pCredentialsCharacteristic->setCallbacks(new CallbacksCredenciales());

  // Característica MAC (solo lectura)
  pMacCharacteristic =
      pService->createCharacteristic(MAC_CHAR_UUID, NIMBLE_PROPERTY::READ);
  pMacCharacteristic->setValue(macAddress.c_str());
  Serial.println("MAC expuesta por BLE: " + macAddress);

  pService->start();

  pAdvertising = NimBLEDevice::getAdvertising();
  pAdvertising->setName("ECultivo-Node");
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->start();

  client.setCallback([](char *topic, byte *payload, unsigned int length) {
    String mensaje = "";
    for (int i = 0; i < length; i++)
      mensaje += (char)payload[i];

    Serial.println("MQTT recibido [" + String(topic) + "]: " + mensaje);

    String topicBomba = "cultivo/bomba/" + WiFi.macAddress();
    String topicActuadores = "cultivo/actuadores/" + WiFi.macAddress();

    if (String(topic) == topicBomba || String(topic) == topicActuadores) {
      // El backend de ML envía un JSON: {"bomba": "ON"}
      if (mensaje.indexOf("\"accion\":\"DOSIFICAR_RIEGO\"") >= 0) {
        long duracionMs = extraerNumeroJson(mensaje, "duracion_ms");
        if (duracionMs >= 0)
          iniciarDosificacionRiego((unsigned long)duracionMs);
        return;
      }
      if (mensaje == "B_NORMAL_ON" || mensaje == "B_NORMAL_OFF") {
        procesarComandoActuador(mensaje);
        return;
      }
      if (mensaje.indexOf("\"ON\"") >= 0 || mensaje == "ON") {
        if (!riegoManualDosificado && !dosificandoRiego) controlarBombaNormal(true);
      }
      if (mensaje.indexOf("\"OFF\"") >= 0 || mensaje == "OFF")
        detenerDosificacionRiego();
    }
  });

  Serial.println("BLE activo. Listo.");
}

// ─── Loop ────────────────────────────────────────────────────────────────────

void loop() {

  // 1. CONEXIÓN WIFI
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
      Serial.println("\n✅ WiFi conectado! IP: " + WiFi.localIP().toString());

      if (MDNS.begin("ecultivo-node")) {
        Serial.println("✅ mDNS iniciado");
      } else {
        Serial.println("❌ Error al iniciar mDNS");
      }

      delay(2000);
      conectarMQTTporMDNS();

      pAdvertising->start();
    } else {
      Serial.println("\n❌ Fallo WiFi. Envía nuevas credenciales por BLE.");
      pAdvertising->start();
    }
  }

  // 2. MANTENIMIENTO MQTT
  if (WiFi.status() == WL_CONNECTED) {
    if (!client.connected()) {
      Serial.print("Conectando a MQTT... ");
      String clientId = "ESP32_ECultivo_" + WiFi.macAddress();
      if (client.connect(clientId.c_str())) {
        Serial.println("✅ MQTT conectado con ID: " + clientId);
        String topicBomba = "cultivo/bomba/" + WiFi.macAddress();
        String topicActuadores = "cultivo/actuadores/" + WiFi.macAddress();
        client.subscribe(topicBomba.c_str());
        client.subscribe(topicActuadores.c_str());
        medicionPendiente = true;
      } else {
        Serial.println("❌ Fallo MQTT (rc=" + String(client.state()) +
                       "). Redescubriendo broker...");
        delay(2000);
        conectarMQTTporMDNS();
        delay(3000);
        return;
      }
    }
    client.loop();
  }

  // 3. SENSORES Y PUBLICACIÓN
  unsigned long tiempoActual = millis();
  if (client.connected() &&
      (medicionPendiente || tiempoActual - tiempoAnterior >= intervalo)) {

    // Datos de demostración. Este sketch no lee sensores físicos.
    // Alternar entre 6 escenarios para forzar todas las alertas que la IA puede
    // clasificar: 0: Normal, 1: Estrés Hídrico, 2: Exceso de Humedad, 3: Alerta
    // de Gas, 4: Alerta de pH, 5: Poca Luz
    static int escenario = 0;

    int temp_a = 24;
    int hum_a = 55;
    int hum_t = 65;
    float valor_ph = 6.5;
    int valor_luz = 15000;
    int valor_gas = 450;

    switch (escenario) {
    case 0: // Normal (Todo óptimo)
      temp_a = random(20, 25);
      hum_a = random(50, 65);
      hum_t = random(60, 75);
      valor_ph = random(60, 70) / 10.0;
      valor_luz = random(10000, 25000);
      valor_gas = random(300, 700);
      break;
    case 1: // Estrés Hídrico (Seco y Caliente -> Enciende Bomba + Alerta
            // Crítica)
      temp_a = random(32, 38);
      hum_a = random(40, 50);
      hum_t = random(10, 25);
      valor_ph = random(60, 70) / 10.0;
      valor_luz = random(20000, 35000);
      valor_gas = random(300, 700);
      break;
    case 2: // Exceso de Humedad (Muy mojado -> Apaga Bomba + Warning)
      temp_a = random(18, 22);
      hum_a = random(70, 85);
      hum_t = random(90, 98);
      valor_ph = random(60, 70) / 10.0;
      valor_luz = random(5000, 15000);
      valor_gas = random(300, 700);
      break;
    case 3: // Alerta de Gas (Fuga de gas o CO2 elevado -> Alerta Crítica)
      temp_a = random(20, 25);
      hum_a = random(50, 65);
      hum_t = random(60, 75);
      valor_ph = random(60, 70) / 10.0;
      valor_luz = random(10000, 25000);
      valor_gas = random(3200, 4800);
      break;
    case 4: // Alerta de pH (Suelo extremadamente ácido -> Alerta Crítica)
      temp_a = random(20, 25);
      hum_a = random(50, 65);
      hum_t = random(60, 75);
      valor_ph = random(15, 30) / 10.0;
      valor_luz = random(10000, 25000);
      valor_gas = random(300, 700);
      break;
    case 5: // Poca Luz (Iluminación insuficiente -> Warning)
      temp_a = random(15, 20);
      hum_a = random(50, 65);
      hum_t = random(60, 75);
      valor_ph = random(60, 70) / 10.0;
      valor_luz = random(100, 600);
      valor_gas = random(300, 700);
      break;
    }

    // Pasar al siguiente escenario para la siguiente transmisión
    escenario = (escenario + 1) % 6;

    String mac = WiFi.macAddress();
    String timestampMs = String(millis());
    String payload = "{";
    payload += "\"mac_address\":\"" + mac + "\",";
    payload += "\"temp_aire\":" + String(temp_a) + ",";
    payload += "\"hum_aire\":" + String(hum_a) + ",";
    payload += "\"hum_tierra\":" + String(hum_t) + ",";
    payload += "\"temp_tierra\":" + String(random(15, 30)) + ",";
    payload += "\"luz\":" + String(valor_luz) + ",";
    payload += "\"lluvia\":" + String(random(0, 100)) + ",";
    payload += "\"gas\":" + String(valor_gas) + ",";
    payload += "\"ph\":" + String(valor_ph, 1) + ",";
    payload += "\"nitrogeno\":" + String(random(10, 60)) + ",";
    payload += "\"fosforo\":" + String(random(5, 40)) + ",";
    payload += "\"potasio\":" + String(random(50, 200)) + ",";
    payload += "\"conductividad\":" + String(random(100, 2000)) + ",";
    payload += "\"salinidad\":" + String(random(0, 45) / 10.0) + ",";
    payload += "\"timestamp_ms\":" + timestampMs;
    payload += "}";
    payload = firmarPayloadMedicion(payload, timestampMs);

    if (client.publish("cultivo/sensores", payload.c_str())) {
      tiempoAnterior = tiempoActual;
      medicionPendiente = false;
      Serial.println("✅ " + payload);
    } else {
      medicionPendiente = true;
      Serial.println("❌ Error al publicar. Bytes del payload: " +
                     String(payload.length()));
      delay(1000);
    }
  }

  if (dosificandoRiego && (long)(tiempoActual - finDosificacionRiego) >= 0) {
    detenerDosificacionRiego();
  }

  // 4. LED estado WiFi
  digitalWrite(LED_WIFI, (WiFi.status() == WL_CONNECTED) ? HIGH : LOW);
}
