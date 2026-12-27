---
cle: "enigma-engine-audio"
titre: "Audio"
titreOnglet: "Audio | EnigmaEngine"
description: "Audio d'EnigmaEngine : miniaudio, sons spatialisés et son de moteur de voiture par couches de régime."
ordre: 3
part: "Travail personnel"
surtitre: "miniaudio"
chapo: "Dans un jeu de course, le son du moteur fait une grande partie de la sensation de vitesse. Au-delà du système audio lui-même, j'ai surtout cherché à obtenir un moteur de voiture crédible à partir d'enregistrements réels."
etiquettes: ["miniaudio", "Audio 3D", "Doppler", "Couches RPM"]
---

<p class="surtitre">Architecture</p>

## Trois briques, calquées sur Unity

Le système repose sur un `ma_engine` de miniaudio, encapsulé dans un `SoundManager` unique. Côté scène, deux composants suffisent :

### SoundManager

Initialise le moteur audio, tient la liste des émetteurs et des écouteurs et les met à jour à chaque frame.

### SoundListener

Les oreilles du joueur : position et orientation transmises à miniaudio. S'il y en a plusieurs, celui de la caméra de jeu active est prioritaire.

### SoundEmitter

Porte un ou plusieurs sons et les place à la position monde de son objet. Son volume est réglable depuis l'inspecteur.

Chaque `Sound` expose le strict nécessaire au gameplay : lecture, boucle, spatialisation, volume, pitch, position et vitesse. La vitesse transmise à miniaudio lui permet en plus de calculer l'effet Doppler.

<p class="surtitre">Sensation</p>

## Un moteur de voiture par couches de régime

Un seul enregistrement accéléré ou ralenti sonne vite faux. J'ai donc utilisé huit boucles enregistrées sur une Mazda MX-5 à régime fixe, de 0 à 7 000 tr/min. Le régime renvoyé par le `VehicleController` décide du mélange entre ces boucles.

Chaque couche reçoit un poids en forme de triangle : 1 à son régime d'enregistrement, 0 au régime des couches voisines. À tout instant, au plus deux couches sont donc audibles et leur somme reste constante, ce qui évite les sauts de volume.

```cpp
float SoundEmitter::ComputeLayerWeight(float rpm, float min, float center, float max)
{
    if (rpm < min || rpm > max)
        return 0.f;
    if (rpm == center)
        return 1.f;
    if (rpm < center)
        return (rpm - min) / (center - min);
    return 1.f - ((rpm - center) / (max - center));
}
```

<div class="demo-regime">Régime moteur (illustration)</div>

Le volume seul ne suffit pas : entre deux enregistrements, le pitch de chaque couche est aussi ajusté pour que la montée en régime reste continue. C'est sur ce réglage fin du pitch et du volume que s'est joué l'essentiel du travail.

<p class="surtitre">Recul</p>

## Limites et suite

### Mixage

Il n'existe pas encore de bus audio (musique, effets, moteur) avec leurs propres volumes. C'est la prochaine brique à ajouter au SoundManager.

### Charge et accélération

Le son dépend aujourd'hui du régime seul. Distinguer accélération et décélération (couches « on load » / « off load ») rendrait le moteur bien plus vivant.
