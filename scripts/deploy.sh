#!/usr/bin/env bash
set -Eeuo pipefail

usage() {
    printf 'Aufruf: %s <SSH-Ziel> [--rollback <Release>]\n' "$0"
}

fail() {
    printf 'NameSync: %s\n' "$*" >&2
    exit 1
}

if [[ ${1-} == --help || ${1-} == -h ]]; then
    usage
    exit 0
fi

target=${1-}
release_pattern='^release\.[A-Za-z0-9]{8}$'
if [[ ! $target =~ ^([A-Za-z0-9_.-]+@)?[A-Za-z0-9][A-Za-z0-9_.-]*$ ]]; then
    usage >&2
    fail 'SSH-Ziel angeben, z. B. pi@192.168.178.21.'
fi

case $# in
    1) release='' ;;
    3)
        [[ $2 == --rollback && $3 =~ $release_pattern ]] || fail 'Ungültige Rollback-Argumente.'
        release=$3
        ;;
    *) usage >&2; exit 2 ;;
esac

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
base_url='https://namesync.david-fischer.dev'

if [[ -z $release ]]; then
    printf '📦 NameSync bauen …\n'
    npm ci
    npm run build
    for file in index.html sw.js manifest.webmanifest; do
        [[ -s dist/$file ]] || fail "Build-Datei fehlt: dist/$file"
    done

    release=$(ssh "$target" 'cd "$HOME/namesync-webspace/releases" && mktemp -d release.XXXXXXXX')
    [[ $release =~ $release_pattern ]] || fail 'Der Pi hat keinen gültigen Release-Namen zurückgegeben.'
    printf '📤 %s nach %s übertragen …\n' "$release" "$target"
    scp -r dist/. "$target:namesync-webspace/releases/$release/" ||
        fail "Upload fehlgeschlagen. current wurde nicht umgeschaltet; $release kann unvollständig sein."
fi

printf '🔗 %s auf %s aktivieren …\n' "$release" "$target"
checksums=$(ssh "$target" bash -se -- "$release" <<'REMOTE'
cd "$HOME/namesync-webspace"
dir="releases/$1"
for file in index.html manifest.webmanifest sw.js; do
    if [[ ! -s $dir/$file ]]; then
        printf 'Release unvollständig: %s/%s fehlt oder ist leer.\n' "$dir" "$file" >&2
        exit 1
    fi
done

sha256sum "$dir/index.html" "$dir/manifest.webmanifest" "$dir/sw.js"
chmod -R a+rX "$dir"
if [[ -L current ]]; then
    printf 'Vorheriges Release: %s\n' "$(readlink current)" >&2
fi
tmp=$(mktemp -d .activate.XXXXXXXX)
trap 'rm -f -- "$tmp/current"; rmdir -- "$tmp"' EXIT
ln -s "$dir" "$tmp/current"
mv -Tf -- "$tmp/current" current
REMOTE
) || fail "Aktivierung konnte nicht bestätigt werden. Prüfe current auf $target."

mapfile -t sums <<< "$checksums"
paths=(/ /ueber /manifest.webmanifest /sw.js)
checksum_indices=(0 0 1 2)
for i in "${!paths[@]}"; do
    path=${paths[i]}
    expected=${sums[${checksum_indices[i]}]}
    if ! actual=$(curl --fail --silent --show-error --max-time 20 "$base_url$path" | sha256sum) ||
        [[ ${actual%% *} != "${expected%% *}" ]]; then
        fail "HTTPS-Prüfung fehlgeschlagen: $base_url$path liefert nicht $release aus. current wurde bereits umgeschaltet."
    fi
    printf '✅ %s\n' "$path"
done
printf 'NameSync aktiv: %s (%s)\n' "$base_url" "$release"
