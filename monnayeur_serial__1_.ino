#include <Arduino.h>

/* =========================================================
   CONFIGURATION HARDWARE
   ========================================================= */
#define COIN_PIN D2      // Pin impulsion monnayeur
#define LED_PIN  D7      // Lampe témoin

/* =========================================================
   VARIABLES GLOBALES
   ========================================================= */
volatile int impulsCount        = 0;
int          lastImpulsReported = 0;
int          montantChoisi      = 0;   // 100, 200 ou 500
int          impulsAttendu      = 0;   // 1, 2 ou 3 selon montant
bool         waitingForCoinSent = false;
int          i                  = 0;

/* =========================================================
   INTERRUPTION MONNAYEUR
   ========================================================= */
void IRAM_ATTR incomingImpuls() {
  impulsCount++;
  i = 0; // reset du compteur temps à chaque impulsion
}

/* =========================================================
   RESET GLOBAL
   ========================================================= */
void resetSystem() {
  montantChoisi      = 0;
  impulsAttendu      = 0;
  impulsCount        = 0;
  lastImpulsReported = 0;
  waitingForCoinSent = false;
  i                  = 0;

  // LED clignotante pour confirmation
  for (int j = 0; j < 3; j++) {
    digitalWrite(LED_PIN, HIGH); delay(150);
    digitalWrite(LED_PIN, LOW);  delay(150);
  }

  Serial.println("------------------------------------------");
  Serial.println("Systeme reinitialise.");
  Serial.println("------------------------------------------");
  Serial.println("Choisissez un montant :");
  Serial.println("  1 --> 100 FCFA (1 impulsion)");
  Serial.println("  2 --> 200 FCFA (2 impulsions)");
  Serial.println("  3 --> 500 FCFA (3 impulsions)");
  Serial.println("------------------------------------------");
}

/* =========================================================
   SETUP
   ========================================================= */
void setup() {
  Serial.begin(115200);

  pinMode(LED_PIN,  OUTPUT);
  pinMode(COIN_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(COIN_PIN), incomingImpuls, FALLING);

  Serial.println("==========================================");
  Serial.println("     DISTRIBUTEUR - CHOIX DU MONTANT     ");
  Serial.println("==========================================");
  Serial.println("Choisissez un montant :");
  Serial.println("  1 --> 100 FCFA (1 impulsion)");
  Serial.println("  2 --> 200 FCFA (2 impulsions)");
  Serial.println("  3 --> 500 FCFA (3 impulsions)");
  Serial.println("------------------------------------------");
}

/* =========================================================
   LOOP PRINCIPALE
   ========================================================= */
void loop() {

  i++;

  // --- Lecture Serial Monitor ---
  if (Serial.available() > 0) {
    String choix = Serial.readStringUntil('\n');
    choix.trim();

    // Commande RESET manuelle
    if (choix.equalsIgnoreCase("RESET")) {
      resetSystem();
      return;
    }

    // Sélection du montant (seulement si pas encore choisi)
    if (montantChoisi == 0) {
      if (choix == "1") {
        montantChoisi = 100;
        impulsAttendu = 1;
      } else if (choix == "2") {
        montantChoisi = 200;
        impulsAttendu = 2;
      } else if (choix == "3") {
        montantChoisi = 500;
        impulsAttendu = 3;
      } else {
        Serial.println("Choix invalide ! Tapez 1, 2 ou 3.");
        return;
      }

      Serial.print("Montant selectionne : ");
      Serial.print(montantChoisi);
      Serial.println(" FCFA");
      Serial.print("Attendu            : ");
      Serial.print(impulsAttendu);
      Serial.println(" impulsion(s)");
    }
  }

  // --- Passer en attente de pièce une seule fois ---
  if (montantChoisi != 0 && !waitingForCoinSent) {
    Serial.println("------------------------------------------");
    Serial.println("Inserez votre piece...");
    Serial.println("------------------------------------------");
    waitingForCoinSent = true;
    i = 0; // reset timer au moment où on commence à attendre
  }

  // --- Signaler chaque nouvelle impulsion reçue ---
  if (impulsCount != lastImpulsReported && waitingForCoinSent) {
    Serial.print("Impulsion recue : ");
    Serial.print(impulsCount);
    Serial.println(" impulsion(s)");
    lastImpulsReported = impulsCount;
    // i est déjà remis à 0 dans l'interruption
  }

  // --- Validation après ~3 secondes sans nouvelle impulsion ---
  if (i >= 300 && montantChoisi != 0 && waitingForCoinSent) {

    bool pieceValidee = false;

    if (impulsCount == impulsAttendu) {
      pieceValidee = true;
    }

    Serial.println("------------------------------------------");
    if (pieceValidee) {
      Serial.print("Piece validee ! ");
      Serial.print(montantChoisi);
      Serial.println(" FCFA acceptes.");
      Serial.println("Distribution en cours...");

      digitalWrite(LED_PIN, HIGH);
      delay(2000);
      digitalWrite(LED_PIN, LOW);

    } else if (impulsCount > 0) {
      Serial.print("Erreur ! ");
      Serial.print(impulsCount);
      Serial.print(" impulsion(s) recues, ");
      Serial.print(impulsAttendu);
      Serial.println(" attendue(s).");
      Serial.println("Piece rejetee.");
    } else {
      Serial.println("Aucune piece inseree. Operation annulee.");
    }

    resetSystem();
  }

  delay(10);
}
