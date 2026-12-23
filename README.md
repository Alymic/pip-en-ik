# Pip & ik

Leerapp voor peuters in het Nederlands en Russisch. De app draait op je eigen Home Assistant en werkt offline.

Stemmen, foto's en namen staan niet in deze repository. Die blijven op je eigen Home Assistant, in `opslag.txt`, `stemmen.json` en `instellingen.json`.

## Installeren

1. Maak in Home Assistant de map `www/pip`.
2. Voeg de integratie Downloader toe en vul `www/pip` in als map.
3. Importeer de blueprint `blueprints/pip_bijwerken.yaml` en maak er een automatisering van.
4. Voer de automatisering een keer uit. Daarna kijkt Home Assistant elke nacht of er iets nieuws is.

## Eigen gegevens

Zet `instellingen.json` in `www/pip`:

```json
{"webhook": "jouw-webhook-id", "child": "Naam", "childRu": "Имя"}
```

## Opnames vanzelf bewaren

1. Voeg de integratie File toe, kies notificatie en vul `/config/www/pip/opslag.txt` in.
2. Importeer `blueprints/pip_opnames_bewaren.yaml` en kies een lange, willekeurige webhook.
3. Zet diezelfde webhook als `"opslag"` in `instellingen.json`.

Elke opname gaat daarna naar Home Assistant en verschijnt op je andere apparaten. Oude opnames blijven staan.

## Ingebouwde stem

`app/stem-basis.json` bevat spraak die door een computer is gemaakt met [Supertonic 3](https://github.com/supertone-inc/supertonic) (model: OpenRAIL-M). Het is geen opname van een echt persoon. Eigen opnames gaan altijd voor.
