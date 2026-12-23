# Pip & ik

Leerapp voor peuters in het Nederlands en Russisch. De app draait op je eigen Home Assistant en werkt offline.

Stemmen, foto's en namen staan niet in deze repository. Die blijven op je eigen Home Assistant, in `stemmen.json` en `instellingen.json`.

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
