---
cle: "canon"
titre: "2D Cannon Shot Simulation"
titreCarte: "2D Cannon Simulation"
resume: "Trajectory simulation of a cannon shot and impact on a pendulum, resulting in oscillatory motion."
titreOnglet: "2D Cannon Shot Simulation | Sasha Menez"
debut: "2025-03"
fin: "2025-03"
duree: "2 weeks"
technos: ["Unity", "C#"]
themes: ["Mathematics"]
image: "../../../assets/projets/canon/Canon_Logo.png"
imageAlt: "Logo du projet Canon"
---

## Project goal

This project aimed to simulate a 2D cannon shot, including the trajectory of a projectile and its collision with a pendulum. It models the motion of a projectile fired by a cannon using kinematics equations, both in a frictionless environment and in a more realistic one that includes air resistance. It also simulates the interaction when the projectile collides with a target pendulum. The project was developed in C# with the Unity game engine.

## Math challenges

- Compute the projectile time equation
- Compute the resulting force at impact on the pendulum
- Compute the trajectory while accounting for air friction
- Simulate the trajectory based on specific initial parameters

## Projectile trajectory

### Without friction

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

### With friction

$$
x(t) = \frac{m}{k} v_0 \cos(\alpha) \left(1 - e^{-\frac{k \cdot t}{m}}\right) + x_0
$$

$$
y(t) = \frac{m}{k} v_0 \sin(\alpha) + \frac{mg}{k} \left(1 - e^{-\frac{k \cdot t}{m}}\right) - \frac{m}{k} g \cdot t + y_0
$$

![Schema des equations de trajectoire du projectile](../../../assets/projets/canon/image1.png)

## Impact force

**B** : box (pendule)\
**P** : projectile (obus)

Linear velocity of the box after impact:

$$
V_B = \frac{(m_B - m_P) \cdot v_B + 2 \cdot m_P \cdot v_P}{m_B + m_P}
$$

Angular velocity of the box after impact:

$$
\omega_B = \frac{V_B}{r}
$$

![Schema des equations de force a l'impact](../../../assets/projets/canon/image2.png)

### Download the project

ZIP file containing the project build

[Download](/TP_Canon.zip)
