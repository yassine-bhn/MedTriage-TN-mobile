# Contrat d'utilisation & consentement aux données (MedTriage-TN)

> **BROUILLON — non juridique, non validé.** Ce document n'est pas un avis juridique et ne constitue pas une approbation finale.
> `01-decisions.md` (la racine) **l'emporte** ; `AGENTS.md` s'applique ; **`vision/` n'est pas modifié** ; aucun consentement ni formulation juridique n'est inventé ;
> le **médecin réel** confirme ; `reviewed_by` est sa signature ; **pas de diagnostic** ; pas de **médicament/dose** (v1) ;
> **SAMU 190** (police 197, protection civile 198) ; **pas un dispositif médical** ; **pas de divulgation silencieuse** ; **pas de changement silencieux de périmètre**.

**Produit :** MedTriage-TN — appui au triage clinique et à l'imagerie (arabe tunisien/Derja, français, anglais, code-switch), médecin réel + patients réels + données réelles.
**Architecture :** React Native + Expo (SDK 58, `expo-audio`), FSD, TDD ; backend Django 5.x + DRF + JWT + Celery + Redis + PostgreSQL ; **CQRS** ; **Transactional Outbox → Kafka** ; **Spark + HDFS + HBase** ; adaptateurs + registre de modèles ; **rien n'est codé en dur** ; `.env`/tokens **hors git**.

---

## 1. Objet

Le présent contrat informe l'utilisateur (patient, ou médecin selon le rôle) des **données collectées**, de leur **utilisation**, de son **consentement**, et de ses **droits**.
Sans l'**approbation explicite** de l'utilisateur (« j'accepte »), les données ci-dessous **ne sont ni envoyées, ni stockées, ni utilisées, ni partagées**.
L'approbation est **enregistrée** (version du contrat, date, pseudonyme, portée). Elle est **révocable** ; la **suppression / effacement** est possible.

## 2. Qui traite les données

- **Projet MedTriage-TN** ; rôle `patient` / `doctor` / `admin` ; pas de vente ; pas de partage tiers sauf contrat explicite (et `01-decisions.md`).
- **Conformité :** droit tunisien ; **Loi organique n°2004-63** ; **INPDP** ; données de santé sensibles ; **pas de conseil juridique** ; le **médecin réel** et la conformité sont responsables.
- **Sécurité :** authentification **JWT** ; stockage sécurisé ; **pas de PII dans les logs/événements** ; **pseudonymisation** ; **`.env`/tokens hors git** ; `X-App-Version`/`X-Platform` seuls dans les en-têtes techniques ; **DICOM dé-identifié** ; contrôle **identifiant gravé (burned-in)**.

## 3. Données concernées (toutes, pas seulement la voix)

À **votre choix séparé** (voir §4), l'utilisateur accepte pour chaque catégorie :

### 3.1 Voix
- Audio vocal ; transcription ; chat vocal (« Discuss ») ; langue (Derja/fr/en).
- **« voice-disease » :** symptômes / maladies **rapportés par l'utilisateur à la voix**. **Ce n'est PAS un diagnostic IA.** La sortie reste « possible causes to discuss with a doctor » / « findings for the doctor to review » (`01-decisions.md`).
- **Voix locale par défaut** (`expo-speech-recognition` / `expo-audio` / `expo-speech`) ; **jamais envoyée sans consentement** ; **confirmation de transcription obligatoire** ; **repli texte** ; app permission micro.
- **Pas d'audio brut dans git/logs/fixtures/notes.**

### 3.2 Données patient
- Identifiants ; données démographiques ; dossier ; `case` ; `state` ; `urgency` ; `EMERGENCY` ; `original_prediction` ; `final_label` ; `corrections` ; `reviewed_by` ; `reviewed_at` ; `validation_state` ; `DOCTOR_REVIEW` / `VALIDATED` / `DOCTOR_VALIDATED` ; `schema_version` ; `event_id` ; `correlation_id` ; `emitted_at` ; `source` ; `model_versions` ; `pipeline_version` ; `model_name` ; `model_version`.
- Actions du médecin ; validation ; rejet ; `FAILED` ; `NEEDS_CONFIRMATION` ; `NEEDS_REUPLOAD` ; **médicaments (données réelles, sortie confirmée par le médecin ; pas de posologie générée v1)** ; données réelles (`01-decisions.md §7`).
- **Pseudonymisation** ; **pas de PII dans logs/événements**.

### 3.3 Images / photos
- Photos cliniques réelles (`clinical_pictures`) ; images sélectionnées/prises par l'appareil ; `image_quality_gate` ; **pas d'images patient dans git**.
- Slot `clinical_pictures` ; `01-decisions.md` ; médecin confirme.

### 3.4 Radiographies (X-ray)
- Radiographies thoraciques réelles (v1 imaging ; `01-decisions.md §4`) ; DICOM ; `image_quality_gate` ; **identifiant gravé (burned-in)** ; **DICOM dé-identifié** ; `NEEDS_REUPLOAD` ; `EMERGENCY` ; **pas de diagnostic** ; médecin confirme.
- `TorchXRayVision DenseNet121` comme checkpoint de départ puis entraîné sur X-rays réelles ; licence écrite ; **pas codé en dur** (`01-decisions.md §6`).

### 3.5 Données dérivées
- Findings ; « possible causes to discuss with a doctor » ; urgence ; `conditions_ranker` **pour revue médecin** (pas diagnostic) ; `SAMU 190` ; `Grad-CAM` (limitation texte) ; confiance → médecin ; partiels valides ; `finding`s.

## 4. Consentements **séparés** (ne pas regrouper silencieusement)

L'utilisateur approuve **séparément** :
1. **Utilisation pour le soin / triage** (analyser, transcrire, confirmer).
2. **Stockage** des données (PostgreSQL / HDFS / HBase) — pas uniquement local.
3. **Utilisation pour l'entraînement** du modèle — **distinct et explicite** (`scope=training`).
4. **Partage** — pas par défaut.

**Une fois l'utilisateur approuvé :** les données consenties peuvent être utilisées **dans la portée acceptée**. **Mais** l'entraînement reste soumis à §5.

## 5. Entraînement (garde-fous — un consentement ne suffit pas)

- `01-decisions.md §7` : données réelles (patients, médecin, dossiers, médicaments, photos, X-rays, corrections médecin) stockées et valides pour entraînement/éval/soin ; **secrets hors git** ; **licence enregistrée** ; `candidate→approved→in-use→retired` ; `candidate→registered→champion→retired/rejected`.
- `01-decisions.md §3` : **ordre** red-flags d'abord/override → ASR→NLU → gatekeeper→imaging → fusion→rapport→médecin ; **outbox→Kafka** ; idempotent ; `CREATED…VALIDATED`, `FAILED` ; `EMERGENCY→SAMU 190` ; `DOCTOR_REVIEW→VALIDATED`.
- `01-decisions.md` / `AGENTS.md` : **rules-before-models** ; red-flag **YAML déterministe** revu par le médecin ; **pas de ML** ; **override** ; **fusion déterministe** ; pas de modèle de fusion ; `reviewed_by` signé ; **KB-01**.
- **Signal d'entraînement = données validées par le médecin** (`DOCTOR_REVIEW→VALIDATED`, `DOCTOR_VALIDATED`, `reviewed_by`, `original_prediction` vs `final_label`/`corrections`, `model_versions`, `pipeline_version`, `schema_version`, `source`, `validation_state`), **pas un artefact brut seul**.
- **Promotion Sprint 6 uniquement** ; **pas de régression** sous-triage + rappel red-flag ; calibration ; métriques + **IC95** ; **G3 ≥1 promu + ≥1 rejeté** ; journal de promotion ; propriétaire = **médecin traitant + Clinical AI** ; `TBD`/`DEFAULT` veto ; pas d'autre sprint.
- **Frozen splits** patient/source/cluster ; **pas aléatoire image** ; **pas de leakage** ; log de leakage ; **licence** ; **pas d'entraînement sur `EXT-*` bloqué** ; rien codé en dur.
- La **note reconstruite** `findings.md:36` « volunteer voice local-only eval-only never uploaded/trained/shared » s'applique si `01-decisions.md` n'a pas été **mis à jour** pour l'entraînement voix/données ; `01-decisions.md` **l'emporte**.

## 6. Ce que MedTriage-TN ne fait **pas**

- **Pas de diagnostic.** Sortie patient : « **possible causes to discuss with a doctor** » / « **findings for the doctor to review** » + urgence + **SAMU 190** (197/198). `not a medical device`. **Médecin confirme** (`DOCTOR_REVIEW→VALIDATED`).
- **Pas de « probable disease » / « maladie probable »** comme sortie ; « voice-disease » = ce que l'utilisateur rapporte.
- **Pas de médicament/prescription/dosage généré v1** ; `Rx` clinician-signed ; `AI triage NEVER generates prescriptions/dosages` (si Amena mock présent).
- **Pas de conseil juridique** ; **pas d'invention** ; pas de `verified` sans preuve.
- **Règles de sécurité avant modèles** ; `EMERGENCY→SAMU 190` ; faible confiance→médecin ; `FAILED` retry manuel ; `NEEDS_REUPLOAD` ; `NEEDS_CONFIRMATION`.
- **Pas de fonctionnalités non prévues** (pas de réservation, pas de notifications, pas de pharmacie/paiement ajoutés par ce contrat).

## 7. Droits de l'utilisateur

- **Approuver / refuser** ; **portée séparée** ; **révoquer** ; **retirer le consentement** ; **suppression / effacement** ; **export** ; **accès** ; **correction** ; **opposition** ; **information** ; **non-discrimination**.
- **Pas de PII dans logs** ; **pas d'audio brut / images / secrets dans git** ; **pas d'entraînement après retrait** (dans la limite des exigences légales + `01-decisions`).
- Langue fr/ar-TN/en ; accessibilité ; `locale-switch`.

## 8. Sécurité & conservation

- JWT secure-store ; `.env`/tokens **non commités** ; pseudonymisation ; DICOM dé-id ; burned-in ; no-PII-logs ; `recordSafeEvent` sanitize ; chiffrement ; accès limité.
- **Conservation** : à définir avec `01-decisions` + légal + médecin ; **pas inventé** ; effacement sur demande.

## 9. Modification & acceptation

- Contrat **versionné** ; `consent_version` ; date ; pseudonyme.
- Changement de contrat = nouvelle approbation requise pour les nouveaux usages.
- **`01-decisions.md` l'emporte** ; `vision/` non modifié ; **pas de changement silencieux de périmètre** (`SC#`/`CH#`, ticket) ; `reviewed_by` ; `SAMU 190`.
- **Ce fichier est un brouillon.** Texte juridique final = revue + `01-decisions` + médecin + conformité + (conseil juridique externe hors périmètre). **Non ajouté : garantie, responsabilité, indemnité.** (`AGENTS.md` : pas d'avertissement légal ajouté aux règles/tickets/rapports ; pas de conseil juridique.)
