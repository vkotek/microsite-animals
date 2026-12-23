# BEZ OBALU — Mobilní osvětová stránka o živočišném průmyslu

Rychlá, bez-závislostní mobilní landing page v češtině navržená pro **QR samolepky, letáky a pouliční osvětu**.

## Co stránka obsahuje
- **Čistá data bez drastických fotek**: Navržená tak, aby ji člověk po naskenování QR kódu na ulici nebo v obchodě hned nezavřel, ale pročetl až do konce.
- **Živé počítadlo od naskenování**: Globální porážky suchozemských zvířat (~2 736/s dle FAO) a porážky jen v České republice (~4/s dle ČSÚ 2025).
- **Vyvážená triáda tvrdých čísel**: Velkochovy a etika, dopad na planetu (83 % půdy pro 18 % kalorií, 15 400 L vody na 1 kg hovězího) a zdraví (WHO/IARC Skupina 1 & 2A, ~70 % světových antibiotik).
- **Osobní kalkulačka dopadu**: Posuvníky pro porce masa a mléčných výrobků/vajec za týden (včetně předvolby „Český průměr“), přepínač horizontu `1 / 5 / 10 let` a výpočet ušetřených životů, vody, CO₂e a zemědělské půdy.
- **Akordeon „Co obal neřekne“**: 6 klíčových oblastí od velkochovů přes mléko/vejce a klima až po česká data ČSÚ.
- **Přímá výzva k přechodu na rostlinnou stravu**: Spodní nativní panely (`<dialog>`) s českými průvodci zdarma (`Veggie Challenge`, `Rostlinně.cz`, `Veganství.cz`, `Soucitně.cz`) a přímými odkazy na dokumenty (`Dominion`, `Zvířata nejíme`, `OBRAZ`, `Earthlings`).

## Lokální náhled
Z kořenového adresáře repozitáře spusť statický server:
```bash
python3 -m http.server 8766
```
Otevři v prohlížeči `http://localhost:8766` (v DevTools přepni na mobilní zobrazení `390×844`).

## Nasazení

### GitHub Pages (`animals.pragensis.eu`)
Repozitář je připravený pro přímé nasazení z větve `main` (kořen `/`) včetně souborů `.nojekyll` a `CNAME`.

1. U svého DNS poskytovatele přidej záznam:
   - Typ: `CNAME`
   - Název: `animals` (`animals.pragensis.eu`)
   - Cíl: `vkotek.github.io`
2. Po propagaci DNS a vydání certifikátu zapni v nastavení repozitáře (**Settings → Pages**) volbu **Enforce HTTPS**.

### Raspberry Pi (vlastní hosting)
Protože jde o 100% statickou stránku (HTML/CSS/JS bez buildu), můžeš repozitář naklonovat přímo na Raspberry Pi a servírovat kořenový adresář přes **Nginx** nebo **Caddy**:
```bash
git clone https://github.com/vkotek/microsite-animals.git
```

## Tipy pro tisk QR samolepek
- Použij co **nejkratší URL** a úroveň opravy chyb **M nebo H**, aby šel QR kód spolehlivě naskenovat i venku nebo při lehkém poškození samolepky.
- Přidej krátký text pod kód, např. *„Co na obalu nenajdeš →“* nebo *„86 miliard ročně · Oskenuj“*.
