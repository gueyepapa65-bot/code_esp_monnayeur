#ifndef SECRETS_H
#define SECRETS_H

#include <pgmspace.h>

/* =========================================================
   WIFI
   ========================================================= */

#define WIFI_SSID "NDAW FAMILLY"
#define WIFI_PASSWORD "massamba2016"

/* =========================================================
   HIVEMQ CLOUD
   ========================================================= */

#define THINGNAME "esp32-monnayeur"

#define AWS_IOT_ENDPOINT "a08b47e80efd494bb11163ecb29959fc.s1.eu.hivemq.cloud"

#define MQTT_PORT 8883

#define MQTT_USERNAME "hivemq.webclient.1779319010798"

#define MQTT_PASSWORD "MNji!y6gHSR,<0a7V1?e"

#define AWS_IOT_PUBLISH_TOPIC "monnayeur/data"

/* =========================================================
   CERTIFICAT ROOT CA
   ========================================================= */

static const char AWS_CERT_CA[] PROGMEM = R"EOF(
-----BEGIN CERTIFICATE-----
MIIDrzCCApegAwIBAgIU...
COLLE ICI LE CERTIFICAT ROOT CA COMPLET
...
-----END CERTIFICATE-----
)EOF";


#endif