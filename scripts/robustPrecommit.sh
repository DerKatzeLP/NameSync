#!/usr/bin/env bash
set -o pipefail

# Farben für Ausgabe
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

UPDATE_MODE=false
RUN_E2E=false

usage() {
    printf 'Aufruf: %s [--update] [--e2e]\n' "$0"
    printf '  --update  Abhängigkeiten aktualisieren\n'
    printf '  --e2e     Chromium bereitstellen und Playwright-Tests ausführen\n'
}

for arg in "$@"; do
    case "$arg" in
        --update) UPDATE_MODE=true ;;
        --e2e) RUN_E2E=true ;;
        --help|-h) usage; exit 0 ;;
        *) printf 'Unbekannte Option: %s\n' "$arg" >&2; usage >&2; exit 2 ;;
    esac
done

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." || exit 1

for tool in npm timeout; do
    if ! command -v "$tool" >/dev/null 2>&1; then
        printf 'Benötigtes Werkzeug fehlt: %s\n' "$tool" >&2
        exit 1
    fi
done

# Parallele Arrays:
#   STEP_LABELS   – Anzeigename & Logfile-Präfix (keine Sonderzeichen)
#   STEP_COMMANDS – tatsächlicher Shell-Befehl
#   STEP_TIMEOUTS – Timeout in Sekunden pro Schritt

if $UPDATE_MODE; then
    STEP_LABELS=("npm-update")
    STEP_COMMANDS=("npm update --save --include=dev --no-audit")
    STEP_TIMEOUTS=(600)
else
    STEP_LABELS=("npm-ci")
    STEP_COMMANDS=("npm ci --include=dev --no-audit")
    STEP_TIMEOUTS=(300)
fi

if [[ -d src ]]; then
    STEP_LABELS+=("tmp-organize" "css-organize" "format" "test" "build")
    STEP_COMMANDS+=(
        "npm run tmp-organize"
        "npm run css-organize"
        "npm run format"
        "npm test"
        "npm run build"
    )
    STEP_TIMEOUTS+=(300 300 300 300 300)
    if $RUN_E2E; then
        STEP_LABELS+=("test-e2e")
        STEP_COMMANDS+=("npm run test:e2e:install && npm run test:e2e")
        STEP_TIMEOUTS+=(600)
    else
        printf '%b\n' "${YELLOW}ℹ️ Playwright übersprungen. Mit --e2e aktivieren.${NC}"
    fi
else
    printf '%b\n' "${YELLOW}ℹ️ Kein src/-Verzeichnis: App-Prüfungen werden übersprungen.${NC}"
fi

STEP_LABELS+=("npm-audit")
STEP_COMMANDS+=("npm run test:audit")
STEP_TIMEOUTS+=(120)

# Status-Array: sammelt Ergebnis jedes Schritts
STATUS=()
DURATIONS=()
mkdir -p logs || exit 1
LOG_DIR=$(mktemp -d "logs/$(date +%Y%m%d_%H%M%S)_XXXXXX") || exit 1

total_steps=${#STEP_LABELS[@]}

# Hilfsfunktion: Millisekunden in lesbares Format umwandeln
format_duration() {
    local ms=$1
    local min=$(( ms / 60000 ))
    local sec=$(( (ms % 60000) / 1000 ))
    local msec=$(( ms % 1000 ))
    if [ $min -gt 0 ]; then
        printf "%dm %d.%03ds" "$min" "$sec" "$msec"
    elif [ $sec -gt 0 ]; then
        printf "%d.%03ds" "$sec" "$msec"
    else
        printf "%dms" "$msec"
    fi
}

TOTAL_START=$(date +%s%3N)
echo -e "${BLUE}=== Robust PreCommit gestartet ($(date)) ===${NC}"
echo "Logs: $LOG_DIR"
if $UPDATE_MODE; then
    echo -e "${YELLOW}🔄 Update-Modus aktiviert (--update)${NC}"
fi

# Jeden Schritt einzeln ausführen + loggen
for idx in "${!STEP_LABELS[@]}"; do
    label="${STEP_LABELS[$idx]}"
    cmd="${STEP_COMMANDS[$idx]}"
    step_timeout="${STEP_TIMEOUTS[$idx]}"
    step_num=$(printf "%02d" $((idx + 1)))

    LOG_FILE="${LOG_DIR}/${step_num}_${label}.log"

    echo -e "\n${YELLOW}🚀 [${step_num}/${total_steps}] ${label}${NC}"
    echo -e "${BLUE}   ▶ ${cmd}${NC}"

    # Befehl ausführen, ANSI bereinigen, in Logfile schreiben
    STEP_START=$(date +%s%N)
    timeout --kill-after=10s "$step_timeout" bash -c "$cmd" 2>&1 |
        sed 's/\x1b\[[0-9;]*[mGKHFJABCDsu]//g' > "$LOG_FILE"
    step_status=("${PIPESTATUS[@]}")
    cmd_exit_code=${step_status[0]}
    log_exit_code=${step_status[1]}
    STEP_END=$(date +%s%N)
    STEP_DURATION=$(((STEP_END - STEP_START) / 1000000))
    DURATIONS+=("$STEP_DURATION")
    STEP_DURATION_FMT=$(format_duration "$STEP_DURATION")

    if (( cmd_exit_code == 0 && log_exit_code == 0 )); then
        STATUS+=("✅ ${step_num}_${label}")
        echo -e "${GREEN}✅ ${label}: ERFOLG (${STEP_DURATION_FMT})${NC}"
    else
        STATUS+=("❌ ${step_num}_${label}")
        echo -e "${RED}❌ ${label}: FEHLER nach ${STEP_DURATION_FMT} (Befehl: $cmd_exit_code, Log: $log_exit_code, siehe $LOG_FILE)${NC}"
        tail -5 "$LOG_FILE"
    fi
done

# === FINALER BERICHT ===
echo -e "\n${BLUE}📊 FINALER BERICHT${NC}"
printf "%-5s %-20s %-10s %-10s %s\n" "Nr." "Schritt" "Status" "Dauer" "Logfile"
echo "-----------------------------------------------------------------------------------------------"

success_count=0
for idx in "${!STEP_LABELS[@]}"; do
    s="${STATUS[$idx]}"
    label="${STEP_LABELS[$idx]}"
    step_num=$(printf "%02d" $((idx + 1)))
    LOG_FILE="${LOG_DIR}/${step_num}_${label}.log"

    if [[ $s == ✅* ]]; then
        ((success_count++))
        printf "${GREEN}%-5s %-20s %-10s %-12s${NC} %s\n" "${step_num}" "${label}" "ERFOLG" "$(format_duration "${DURATIONS[$idx]}")" "${LOG_FILE}"
    else
        printf "${RED}%-5s %-20s %-10s %-12s${NC} %s\n" "${step_num}" "${label}" "FEHLER" "$(format_duration "${DURATIONS[$idx]}")" "${LOG_FILE}"
    fi
done

TOTAL_END=$(date +%s%3N)
TOTAL_DURATION=$((TOTAL_END - TOTAL_START))

echo "-----------------------------------------------------------------------------------------------"
echo "✅ Erfolge: $success_count/$total_steps"
echo "❌ Fehler:  $((total_steps - success_count))/$total_steps"
echo "⏱️  Gesamtdauer: $(format_duration "$TOTAL_DURATION")"

if [ $success_count -eq $total_steps ]; then
    echo -e "${GREEN}🎉 Alle Schritte erfolgreich!${NC}"
    final_exit_code=0
else
    echo -e "${YELLOW}⚠️  Mindestens eine Precommit-Prüfung ist fehlgeschlagen.${NC}"
    final_exit_code=1
fi

# Der Exit-Code wird erst nach dem vollständigen Bericht gesetzt, damit alle
# Schritte inklusive Updates und Diagnoselogs erzeugt werden.

echo "📁 Logs: $LOG_DIR"
echo -e "${BLUE}=== Robust PreCommit beendet ($(date)) ===${NC}"
exit "$final_exit_code"
