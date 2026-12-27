---
cle: "enigma-engine-physique"
titre: "Physics"
titreOnglet: "Physics | EnigmaEngine"
ordre: 1
part: "Personal work"
surtitre: "Jolt Physics"
chapo: "My goal was not only to integrate Jolt, but to build an engine layer that ties scene, editor, gameplay and simulation together consistently, all the way to a drivable car."
etiquettes: ["Jolt Physics", "Physicalbody", "Compound shapes", "VehicleController", "Job system"]
---

<p class="surtitre">The foundation</p>

## Physicalbody, the object's physics manager

In EnigmaEngine, an object never talks to Jolt directly. I introduced a central layer, `Physicalbody`, which acts as the local physics manager of a `GameObject`. It centralizes the colliders, the active Jolt body, the motion type, transform synchronization and collision feedback to gameplay.

![Diagram of how Physicalbody works in EnigmaEngine](../../../../assets/projets/enigma-engine/physicalbody-schema.png)

This class does not replace the other components, it coordinates them. The `Collider` describes a shape, the `Body` holds the Jolt reference and its `BodyID`, and the `Physicalbody` links both to produce a single physical representation per object.

### Shape

The `Collider` builds its Jolt shape and keeps its local offsets.

### Body

The `Body` creates and destroys the body in the `PhysicsSystem` from the final shape.

### Coordination

The `Physicalbody` rebuilds, updates and dispatches the physics state around the object.

<p class="surtitre">Shapes</p>

## Several colliders, one body

Every collider derives from a common base that handles the parent, the local position and rotation, and the Jolt shape. Each type then builds its own shape: `BoxCollider`, `SphereCollider`, `MeshCollider` and `ConvexCollider`.

When an object carries several colliders, I do not create several small independent bodies. The `Physicalbody` gathers them into a **compound shape**, then creates or rebuilds the body from that single volume. As soon as a collider changes size or position, the rebuild runs automatically.

![Colliders shown in the EnigmaEngine editor](../../../../assets/projets/enigma-engine/physics-collider-screen4.png)

> Each body stores a pointer to its `Physicalbody` in its `userData`. That link is what later lets a Jolt contact be traced back to the engine object and its scripts.

<p class="surtitre">Component facade</p>

## Rigidbody: expose without duplicating

The `Rigidbody` is the component added from the editor. It exposes what you expect from a dynamic object (mass, gravity, static / kinematic / dynamic motion type, trigger mode, velocities and forces), but every one of these operations is executed by the `Physicalbody`. The `Rigidbody` exposes, the `Physicalbody` executes: the physics logic lives in a single place.

An edge case is handled along the way: an object that gets a `Rigidbody` without any collider receives an `EmptyCollider`, so a minimal physical support always exists.

<p class="surtitre">Scene ↔ simulation</p>

## Keeping two worlds in sync

Physics runs at a fixed step, rendering at the display rate. Synchronization therefore has to work both ways.

1. **Scene → physics**\
   A modified transform or collider updates the pose or shape in Jolt.
2. **Fixed step**\
   `PhysicsSystem::Update` simulates, parallelized by Jolt's job system.
3. **Physics → scene**\
   The computed position and rotation are stored in the `Physicalbody`.
4. **Interpolation**\
   The displayed transform is interpolated between the last two physics steps.

```cpp
// Physicalbody::UpdateParentTransform(alpha)
gameObject->transform.SetPosition(Math::Vector3D::Lerp(previousPositionAfterPhysics, positionAfterPhysics, alpha));
gameObject->transform.SetRotation(Math::Quaternion::Slerp(previousRotationAfterPhysics, rotationAfterPhysics, alpha));
```

> A concrete case: in play mode, moving a physical object with the gizmos cannot just move its visual `Transform`. Otherwise the scene shows one position while Jolt simulates another. `UpdatePhysicsTransform` sends the change back to the body.

<p class="surtitre">Into gameplay</p>

## From Jolt contacts to scripts

Jolt callbacks fire during the simulation, potentially from several threads. I therefore never call gameplay code there: the `ContactListener` only queues body pairs, and dispatching happens after the physics step, on the main thread.

1. **Detection**\
   Jolt reports the contact to the `ContactListener`.
2. **Queue**\
   The pair is stored in `contactsAdded`, `Persisted` or `Removed`.
3. **Resolution**\
   `UpdateCallBacks()` finds both `Physicalbody` through the `userData`.
4. **Dispatch**\
   Registered scripts receive `OnCollisionEnter`, `Stay` or `Exit`.

```cpp
for (Scripting::IScript* script : pb->collisionManager->*scriptList)
    (script->*callback)(*pb, *pb2);
for (Scripting::IScript* script : pb2->collisionManager->*scriptList)
    (script->*callback)(*pb2, *pb);
```

A single function handles all three lists thanks to pointers to members. It is also a deliberate API choice: unlike Unity, I did not split `OnCollision` and `OnTrigger`. A body becomes a sensor with `SetTrigger`, and the script-side interface stays more compact.

<p class="surtitre">The most visible piece</p>

## VehicleController

The `VehicleController` builds a complete car on top of Jolt's vehicle building blocks, not just a rigidbody pushed around by forces. It assembles the body, the four wheels, the suspension, the anti-roll bars, the differential, the engine, the gearbox and the vehicle constraint. Scripts only need to send the player's input and read the RPM, the speed or the current gear.

| Group | Settings exposed in the editor |
| --- | --- |
| General | mass, max roll angle, FWD / RWD / AWD drive, automatic or manual gearbox |
| Suspension | front / rear stiffness, frequency, damping |
| Engine | max torque, min / max RPM, inertia, angular damping |
| Wheels | radius, width, wheelbase, track, steering angle, brake torque |

The hard part: many of these settings cannot be changed on a Jolt vehicle once it is built. Each setter therefore triggers a clean rebuild of the car (`DeleteCar()` then `CreateCar()`), which makes it possible to tune the handling live from the inspector, in play mode. Wheels are drawn as gizmos to check their placement.

```cpp
// Scripting API
void SetDriverInput(float inForward, float inRight, float inBrake, float inHandBrake) const;
float GetRPM() const;
float GetSpeed() const;   // km/h
int   GetCurrentGear();
```

> The RPM returned by `GetRPM()` directly drives the engine sound: see the [Audio](/en/projects/enigma-engine/audio/) page.

<p class="surtitre">Hindsight</p>

## Limits and next steps

### Collision layers

Filtering relies on two fixed layers (static / moving). It is enough for the demo, but the next step is a layer system configurable at runtime, like Unity's.

### Physics queries

Scripts do not have access to Jolt raycasts and overlaps yet. Exposing them would open the way to opponent AI and finer triggers.
