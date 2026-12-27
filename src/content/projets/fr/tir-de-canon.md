---
cle: "canon"
titre: "Simulation d'un tir de canon en 2D"
titreCarte: "Simulation d'un tir de canon en 2D"
resume: "Simulation de trajectoire d'un tir de canon et d'un impact sur un pendule, résultant en un mouvement oscillatoire."
titreOnglet: "Simulation d'un tir de canon en 2D | Sasha Menez"
debut: "2025-03"
fin: "2025-03"
duree: "2 semaines"
technos: ["Unity", "C#"]
themes: ["Mathématiques"]
image: "../../../assets/projets/canon/Canon_Logo.png"
imageAlt: "Logo du projet Canon"
---

## Objectif du projet

Ce projet visait à simuler un tir de canon en 2D, incluant la trajectoire d'un projectile et sa collision avec un pendule. Il modélise le mouvement d'un projectile tiré par un canon à l'aide des équations de la cinématique, à la fois dans un environnement sans frottements et dans un environnement plus réaliste incluant la résistance de l'air. Il simule également l'interaction lors de la collision du projectile avec un pendule cible. Le projet a été développé en C# avec le moteur Unity.

## Défis mathématiques

- Calculer l'équation horaire de l'obus du canon
- Calculer la force résultante à l'impact sur le pendule
- Calculer la trajectoire de l'obus en prenant en compte la friction de l'air
- Simuler la trajectoire de l'obus en fonction de paramètres initiaux particuliers

## Trajectoire du projectile

### Sans forces de frottement

$$
V_x(t) = v_0 \cos(\alpha)
$$

$$
V_y(t) = -gt + v_0 \sin(\alpha)
$$

$$
x(t) = v_0 \cos(\alpha) \cdot t + x_0
$$

$$
y(t) = -\frac{1}{2}gt^2 + v_0 \sin(\alpha) \cdot t + y_0
$$

$$
x(y) = -\frac{g}{2(v_0^2cos^2(\alpha))} (x - x_0)^2 + tan(\alpha)(x - x_0) + y_0
$$

### Avec forces de frottement

$$
x(t) = \frac{m}{k} v_0 \cos(\alpha) \left(1 - e^{-\frac{k \cdot t}{m}}\right) + x_0
$$

$$
y(t) = \frac{m}{k} v_0 \sin(\alpha) + \frac{mg}{k} \left(1 - e^{-\frac{k \cdot t}{m}}\right) - \frac{m}{k} g \cdot t + y_0
$$

![Schema des equations de trajectoire du projectile](../../../assets/projets/canon/image1.png)

## Force à l'impact

**B** : box (pendule)\
**P** : projectile (obus)

Vitesse linéaire de la boîte après impact :

$$
V_B = \frac{(m_B - m_P) \cdot v_B + 2 \cdot m_P \cdot v_P}{m_B + m_P}
$$

Vitesse angulaire de la boîte après impact :

$$
\omega_B = \frac{V_B}{r}
$$

![Schema des equations de force a l'impact](../../../assets/projets/canon/image2.png)

### Télécharger le projet

Fichier ZIP contenant la build du projet

[Télécharger](/TP_Canon.zip)
