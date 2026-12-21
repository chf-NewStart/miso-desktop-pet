# Explicit release allowlist. Custom/imported PNGs never enter either package.
stage_miso() {
    mkdir -p "$1/linux" "$1/maker"
    cp miso.png bear.png bed.png work.png wheel.png affection.png "$1/"
    cp linux/updates.py "$1/linux/"
    cp maker/index.html maker/style.css maker/maker.js maker/character.js maker/sample.js "$1/maker/"
    cp linux/README.txt "$1/README.txt"
    if [ -n "$2" ]; then
        mkdir -p "$1/pets"
        cp "$2/Ittisak (Cute).png" "$2/Sardaar (Real).png" "$2/Nasser (Rider).png" \
           "$2/Houfu (Fighter).png" "$2/Husam (Swimmer).png" "$1/pets/"
        cp ittisak-skating.png sardaar-chibi.png sardaar-persian.png nasser-start.png houfu-roll.png "$1/"
        chmod 644 "$1/pets/"*.png
    fi
}
