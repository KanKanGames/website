# Mechanics

This page explains how the game works: character stats, block breaking, combat, the day cycle, enemies, loot and the boss.

> 🔒 = Full version only.

---

## Character

| Stat | Starting value |
|---|---|
| Health | 100 |
| Armor (defense) | 5 |
| Movement speed | 5 |
| Jump force | 10 |
| Climb speed (ladders) | 5 |
| Critical hit rate | 10% |
| Critical damage multiplier | ×1.5 |
| Base damage | Bare-hand hits &amp; pickaxes deal melee damage (`v0.1.4`); weapons deal higher damage |
| Stamina | 100 |
| Stamina regeneration | 10 per second (after a 1 s delay) |
| Mana | 40 base max (`4/s` regen) — used by Magic &amp; Summon weapons 🔒 |
| Breath | 10 s underwater breath pool |
| Health regeneration | 3 per second (3.5 s after combat) |
| Respawn time | 10 s |

### Dash

Press `Left Shift` to dash quickly in your movement direction.

- **Cost:** 25 stamina
- **Cooldown:** 2 s
- **Duration:** 0.3 s

---

## Inventory and equipment

| | Count |
|---|---|
| Inventory slots | 36 (9-slot hotbar + 3 rows) |
| Armor slots | 3 (Head, Chest, Legs) |
| Accessory slots | 3 |
| Chest capacity | 27 slots |

- Press `1`–`9` to select a hotbar slot; the selected item is the one in your hand.
- Press `Tab` to open the inventory. You can pick items up with the cursor and move or swap them.
- Press `T` to **throw** (drop) the item in your hand, or `Ctrl + T` to throw the whole stack.
- If your inventory is full, picked-up or crafted items drop on the ground.
- **Shift + Left Click** quickly transfers items between your inventory and a chest/crafting UI, or directly equips/swaps armor and accessories (`v0.1.4`).
- A **pickup feed** in the bottom-left corner shows recently collected items.
- The inventory has a **trash slot**. Dropping an item on it replaces whatever was there before — even if it's the same item type, the old stack is discarded and only the new one remains (e.g. drop 10 Wood, then drop 1 Wood: only 1 Wood remains in the trash slot). Items in the trash slot can still be retrieved by dragging them back out.
---

## Block breaking

Break blocks by holding left-click with a **pickaxe** (or bare-handed for some blocks). Pickaxe range is **5** (Diamond Pickaxe **6**); bare-hand range is **6** blocks.

### Break time

```text
Break time (s) = Block hardness ÷ Tool speed
```

If your tool **tier** is lower than the block's required tier, **the block cannot be broken**.

**Tool tiers (low to high):** Hand → Wood → Stone → Iron → Gold → Diamond

### Block hardness and required tier

| Block | Hardness | Required tool tier | Drops |
|---|---|---|---|
| Dirt | 0.7 | Hand | Dirt |
| Grass | 1.0 | Hand | Grass |
| Leaf | 0.1 | Hand | Leaf |
| Smooth Stone | 3.0 | Wood | Smooth Stone |
| Snow 🔒 | 0.5 | Hand | Snow |
| Stone | 1.3 | Wood | Stone |
| Wood | 1.0 | Hand | Wood |
| Coal Ore | 2.0 | Stone | Coal |
| Diamond Ore | 3.0 | Gold | Diamond |
| Gold Ore | 2.6 | Iron | Gold (Raw) |
| Iron Ore | 2.3 | Stone | Iron (Raw) |
| Glacierore Leaf 🔒 | 0.1 | Hand | Glacierore Leaf |
| Glacierore Wood 🔒 | 1.0 | Hand | Glacierore Wood |
| Mesquite Leaf 🔒 | 0.1 | Hand | Mesquite Leaf |
| Mesquite Wood 🔒 | 1.0 | Hand | Mesquite Wood |
| Sand 🔒 | 0.7 | Hand | Sand |
| Stone Sand 🔒 | 1.3 | Wood | Stone Sand |
| Stone Snow 🔒 | 1.3 | Wood | Stone Snow |

### Break times (seconds)

`✖` = cannot be broken with that tool.

| Block (required tier) | Hand | Wood | Stone | Iron | Gold | Diamond |
|---|---|---|---|---|---|---|
| Dirt (Hand) | 1.17 s | 0.93 s | 0.70 s | 0.35 s | 0.23 s | 0.17 s |
| Wood (Hand) | 1.67 s | 1.33 s | 1.00 s | 0.50 s | 0.33 s | 0.25 s |
| Stone (Wood) | ✖ | 1.73 s | 1.30 s | 0.65 s | 0.43 s | 0.33 s |
| Coal Ore (Stone) | ✖ | ✖ | 2.00 s | 1.00 s | 0.67 s | 0.50 s |
| Iron Ore (Stone) | ✖ | ✖ | 2.30 s | 1.15 s | 0.77 s | 0.57 s |
| Gold Ore (Iron) | ✖ | ✖ | ✖ | 1.30 s | 0.87 s | 0.65 s |
| Diamond Ore (Gold) | ✖ | ✖ | ✖ | ✖ | 1.00 s | 0.75 s |
| Smooth Stone (Wood) | ✖ | 4.00 s | 3.00 s | 1.50 s | 1.00 s | 0.75 s |

### Placement

- Block and wall placement range is **5 blocks**.
- The **Iron Chisel** breaks walls and reshapes some blocks.
- Some blocks (Workbench, Furnace, Chest, Bed…) cannot be reshaped.
- Trying to break an unbreakable block or one above your pickaxe tier shows an on-screen warning.

### Lighting and tree felling

- **Tile-based lighting (`v0.1.4`):** Underground caves are truly dark. Torches, furnaces, and players emit light around them, and day/night affects surface lighting.
- **Natural cave entrances &amp; backdrops:** Caves have natural openings and dirt/sand/snow/stone backdrops underground.
- **Tree felling:** Breaking a tree's trunk fells the entire tree above it, and trees do not block movement.

---

## Combat

### Damage calculation

```text
1. Crit?        → chance = attacker's crit rate
                → if crit, damage × crit multiplier
2. Reduction    = Defense ÷ (Defense + 10)
3. Final damage = Damage × (1 − Reduction)     (minimum 1)
```

Examples (Defense → reduction): 5 → 33% · 14 (Iron set) → 58% · 23 (Gold set) → 70% · 35 (Diamond set) → 78%.

Equipment and accessories raise your defense (e.g. Shield +10). Some attackers can have armor penetration, which lowers the target's effective defense.

### Other rules

- A hit target is **knocked back**. There is a short cooldown, so you can't be chain-knocked-back.
- Being hit interrupts health regeneration (the combat cooldown restarts).
- Since `v0.1.4`, **pickaxes deal melee damage** and you can hit enemies with your bare hands.
- The full version adds **4 combat classes** (Melee, Ranged, Magic, and Summon) alongside dedicated accessories and Mana management 🔒.

For weapon damage values see [Items → Weapons](/items?id=weapons).

---

## Time and day cycle

- The in-game clock starts at **08:00**.
- **1 real second = 1 in-game minute**, so one in-game day is **24 real minutes**.
- **Day:** 06:00 – 18:00 (12 real minutes)
- **Night:** 18:00 – 06:00 (12 real minutes)

At night **more and more dangerous enemies** spawn on the surface. The background also changes.

---

## World and biomes

| | Demo | Full version |
|---|---|---|
| Size | 300 × 200 blocks | 800 × 500 blocks |
| Surface level | ~85% of world height | ~90% of world height |
| Biomes | Forest (100%) | 7 biomes: Forest, Desert, Snow, Spore Marsh, Ashen Steppe, Crystal Caves, Magma Depths |
| Cave pockets | 15–20 | 60–70 |
| Castle Ruins | 1 | 1 |

Each biome has two **layers**: **Surface** and **Underground**. The world is generated in steps: biomes, surface height, terrain fill, caves, ores, then structures. The same **seed** always produces the same world.

### Ore depth

Percentages are height measured from the **bottom** of the world (0% = deepest).

| Ore | Range | Most common at | Vein size | Pickaxe needed |
|---|---|---|---|---|
| Coal | 55% – 87% | 60% | 5–10 blocks | Stone |
| Iron | 15% – 65% | 25% | 5–10 blocks | Stone |
| Gold | 0% – 25% | 10% | 8–16 blocks | Iron |
| Diamond | 0% – 15% | 5% | 6–12 blocks | Gold |

### Structures

| Structure | Where | Contents |
|---|---|---|
| **Tree** | Surface: Forest 50–75, Snow 🔒 25–50, Desert 🔒 5–10 | Wood, Leaf (Mesquite / Glacierore Wood in desert / snow) |
| **Cave pocket** | Underground, 5%–35% height from the bottom | Chests |
| **Castle Ruins** (Dracula's Lair) | Underground, 5%–20% height from the bottom, **1 per world** | **Vampire Altar**, torches, stone brick walls |

The Blood Compass points you to the Castle Ruins.

---

## Enemies

Enemies spawn automatically depending on your layer and the time of day, and despawn when you move far away.

### Spawn rules

| Layer | Time | Max enemies | Spawn interval | Spawn distance |
|---|---|---|---|---|
| Forest surface | Day | 5 | 10 s | 10–20 blocks |
| Forest surface | Night | 10 | 6 s | 10–20 blocks |
| Underground | Day / Night | 20 | 6 s | 10–15 blocks |

Desert and Snow surfaces 🔒 use the **same** values as the forest surface (5 by day / 10 by night, same interval and distance).

### What spawns where

Percentages are computed from spawn weights (one enemy is picked per spawn).

| Place / Time | Enemies |
|---|---|
| **Forest – Day** | Green Slime 67%, Slime 33% |
| **Forest – Night** | Creature 53%, Slime 13%, Green Slime 13%, Boar 13%, Phoenix 7% |
| **Underground** | Bat 56%, Slime 33%, Creature 11% |
| **Desert – Day** 🔒 | Yellow Slime 50%, Orange Slime 50% |
| **Desert – Night** 🔒 | Creature 42%, Cactus Man 26%, Elder Phoenix 11%, Yellow Slime 11%, Orange Slime 11% |
| **Snow – Day** 🔒 | Purple Slime 62%, Slime 38% |
| **Snow – Night** 🔒 | Gingerbread Man 41%, Creature 24%, Purple Slime 24%, Slime 12% |

### Enemy stats

| Enemy | Health | Contact damage | Behavior |
|---|---|---|---|
| <img src="_media/sprites/slime-blue.png" alt="" class="wiki-sprite-inline" />[**Slime**](/enemies/slime) | 30 | 5 | Hops along; attacks if it notices you within 10 blocks. |
| <img src="_media/sprites/slime-green.png" alt="" class="wiki-sprite-inline" />[**Green Slime**](/enemies/green_slime) | 40 | 7 | A tougher Slime. |
| <img src="_media/sprites/slime-yellow.png" alt="" class="wiki-sprite-inline" />[**Yellow Slime**](/enemies/yellow_slime) 🔒 | 35 | 6 | Desert; a bit faster than the Slime. |
| <img src="_media/sprites/slime-orange.png" alt="" class="wiki-sprite-inline" />[**Orange Slime**](/enemies/orange_slime) 🔒 | 50 | 9 | Desert; slow but hits hard. |
| <img src="_media/sprites/slime-purple.png" alt="" class="wiki-sprite-inline" />[**Purple Slime**](/enemies/purple_slime) 🔒 | 45 | 8 | Snow. |
| <img src="_media/sprites/bat.png" alt="" class="wiki-sprite-inline" />[**Bat**](/enemies/bat) | 20 | 4 | Flies erratically; 12-block vision. |
| <img src="_media/sprites/boar.png" alt="" class="wiki-sprite-inline" />[**Boar**](/enemies/boar) | 80 | 12 | **Charges** when it sees you (0.8 s wind-up, 1.2 s recovery). |
| <img src="_media/sprites/creature.png" alt="" class="wiki-sprite-inline" />[**Creature**](/enemies/creature) | 30 | 5 | Throws **Pillows** from range (10 damage), 10-block attack range. |
| <img src="_media/sprites/phoenix.png" alt="" class="wiki-sprite-inline" />[**Phoenix**](/enemies/phoenix) | 60 | 5 | Hovers above you and **drops eggs** (20 damage). |
| <img src="_media/sprites/cactus-man.png" alt="" class="wiki-sprite-inline" />[**Cactus Man**](/enemies/cactus_man) 🔒 | 30 | 13 | Throws cactus spines from range (20 damage). |
| <img src="_media/sprites/gingerbread-man.png" alt="" class="wiki-sprite-inline" />[**Gingerbread Man**](/enemies/gingerbread_man) 🔒 | 30 | 12 | Throws cookies from range (20 damage). |
| <img src="_media/sprites/phoenix-elder.png" alt="" class="wiki-sprite-inline" />[**Elder Phoenix**](/enemies/elder_phoenix) 🔒 | 120 | 10 | A stronger Phoenix; its eggs deal 30 damage. |

### Enemy drops

| Enemy | Drops |
|---|---|
| **Slime** | 1–3 Slime Gel (always) · 20% 1–2 Raw Iron · 5% 1 Raw Gold |
| **Bat** | 20% Bat Wing · 1–2 rolls, each 15% 1–2 Raw Iron, 5% Raw Gold |
| **Boar** | 70% 1–2 Boar Tooth · 0–1 roll: 15% Raw Iron, 5% Raw Gold |
| **Creature** | 20% 1–2 Raw Iron · 5% Raw Gold · 4% Pillow |
| **Phoenix** | 0–1 roll of **Phoenix Feather** (1–2) and a separate 0–1 roll of **Phoenix Meat** (1–2). Either may or may not drop. |
| **Cactus Man** 🔒 | 85% 1–3 Cactus Fiber · 24% Raw Iron · 6% Raw Gold |
| **Gingerbread Man** 🔒 | 65% Cookie · 12% Raw Iron · 3% Raw Gold |
| **Elder Phoenix** 🔒 | Elder Phoenix Feather (0–1 roll, 1–2) · 1–2 Phoenix Meat (always) |
| **Dracula** | Heart, Cape or Teeth (one of three, equal chance) |
---

## Chests and loot

**Chests** are found in underground cave pockets. Right-click a chest to open it. Each chest rolls **three pools**:

**Pool 1 — 4 to 8 rolls**

| Item | Chance | Amount |
|---|---|---|
| Torch | 35% | 8–16 |
| Wood | 25% | 8–16 |
| Throwable Light | 20% | 4–8 |
| Bottle | 20% | 2–4 |

**Pool 2 — 3 to 5 rolls**

| Item | Chance | Amount |
|---|---|---|
| Arrow | 33% | 8–16 |
| Dart | 22% | 8–16 |
| Healing Potion | 17% | 1–2 |
| Bed | 11% | 1 |
| Bow | 11% | 1 |
| Pillow | 6% | 1 |

**Pool 3 — 1 roll (rare)**

| Result | Chance | Amount |
|---|---|---|
| Nothing | 36% | — |
| Dracula Pendant Fragment | 15% | 1 |
| Blood Compass | 10% | 1 |
| Coal | 10% | 8–16 |
| Iron Ingot | 10% | 2–4 |
| Return Mirror | 5% | 1 |
| Gold Ingot | 5% | 1–2 |
| Four Leaf Clover | 3% | 1 |
| Sneakers / Jump Boots / Shield | 2% each | 1 |

> **Demo:** the demo world has **one** cave-pocket chest (underground, 5%–35% height) with a **guaranteed Dracula Pendant Fragment**. The full version has no such special chest; you have to find the Fragment in normal chests (15%).

---

## Dracula

<div class="wiki-infobox">
<div class="infobox-title">Dracula</div>
<div class="infobox-media">
<img src="_media/sprites/dracula.png" alt="Dracula sprite" class="pixel-art" style="height:68px;margin-bottom:0.55rem;" />
<img src="../images/press/screenshot12.webp" alt="Dracula boss fight underground" class="pixel-art" />
<div class="infobox-caption">Lord of the Night</div>
</div>
<div class="infobox-section">Boss Stats</div>
<div class="infobox-row"><div class="infobox-label">Base HP</div><div class="infobox-value">2,000 (+60% / extra player)</div></div>
<div class="infobox-row"><div class="infobox-label">Armor</div><div class="infobox-value">8 (Phase 1) / 2 (Phase 2)</div></div>
<div class="infobox-row"><div class="infobox-label">Damage</div><div class="infobox-value">15</div></div>
<div class="infobox-row"><div class="infobox-label">Location</div><div class="infobox-value">Castle Ruins</div></div>
<div class="infobox-row"><div class="infobox-label">Summon</div><div class="infobox-value">Dracula Pendant</div></div>
<div class="infobox-row"><div class="infobox-label">Drops</div><div class="infobox-value">Heart, Cape, or Teeth</div></div>
</div>

The game's first big boss, and the last step of the Guide. See also the dedicated [Dracula Boss Page](/bosses/dracula).

### Summoning

1. Use the **Blood Compass** to find the Castle Ruins (Dracula's Lair).
2. Find the **Vampire Altar** in this underground structure.
3. **Right-click** the altar while you have the **Dracula Pendant** in your inventory.

The Pendant is crafted at an Alchemy Table: 1× Pendant Fragment + 3× Bat Wing + 2× Gold Ingot + 1× Diamond. Pendant Fragments come from underground chests.

> *"Hint: Dracula hates sunshine."* — the Pendant's description

- **In the demo**, the Pendant is **not consumed** when summoning Dracula.
- **In the full version**, the Pendant **is consumed** upon summoning.
- The **altar persists** and can be reused to summon Dracula again.
- Dracula can be summoned **at any time of day** — the altar is underground, so there's no day/night restriction. (The "hates sunshine" hint is flavor text, not a gameplay mechanic.)

### The fight

| | Phase 1 | Phase 2 (below 50% health) |
|---|---|---|
| Health | 2000 (scales with players *) | — |
| Armor | 8 | 2 |
| Movement | Flies in circles around the target | Fast **dash chain** (4 dashes in a row) |
| Damage | 15 | 15 |
| Crit | 10% (×1.5) | 30% (×1.8) |
| Special | Summons a **Bat** every 8 s (max 2 alive) | **Drain aura**: 3 damage per second within 4 blocks |

\* Health scales with player count: `Max Health = Base Health × (1 + 0.6 × (extra players))`. Each player beyond the first adds **+60% max health** (e.g. 2 players → 2600 HP, 3 players → 3200 HP, 4 players → 3800 HP).

- **Phase 2 has lower armor (2 vs. 8) by design** — the trade-off for Dracula becoming faster and more aggressive (dash chain, drain aura) is that he's easier to hit.
- The phase threshold is confirmed: **health ≤ 50%** triggers Phase 2.
- The boss has dedicated sound effects and music cues for summoning, phase change, and death.

### Loot

When Dracula dies he drops one of **Heart, Cape or Teeth**. They are currently **not usable in the demo**. In the demo, defeating Dracula opens the **Demo Completed** screen.

### Other bosses 🔒

In the full version, each major biome region has its own boss encounter &amp; side quest:

| Boss | Biome / Region | Summon item &amp; station |
|---|---|---|
| **Fungal Mother** *(Queen of the Rot)* | Spore Marsh | Spore Heart at the Spore Shrine |
| **Rime Wyvern** *(Wings of the White Silence)* | Snow | Frozen Heart at the Frost Altar |
| **Clockwork Guardian** *(Keeper of the Buried Hour)* | Desert | Ancient Mainspring at the Hourglass Shrine |
| **Forge Giant** *(Heart of the Deep Forge)* | Magma Depths | Molten Core at the Forge Anvil |

---

## Fishing and fluids

- Craft a **Wooden Fishing Rod** or **Iron Fishing Rod** at a Workbench, cast into water, and use again when the bobber dips. Cook any fish at a **Furnace** to make **Cooked Fish** (restores health).
- Craft a **Bucket** (3× Iron Ingot) to scoop and pour **Water** or **Lava**. Where lava meets water, **Obsidian** 🔒 forms.

---

## Death and respawn

- When you die, the "You have died!" screen appears and you respawn after **10 seconds**.
- **Dying does not cost you any items.** Your inventory and equipment stay with you.
- You respawn at **the last bed you used**, or at the world spawn if you have none.
- The **Return Mirror** teleports you to your bed.
- In multiplayer, you can **spectate** other players at any time — not just while dead (`N` cycles the target, `R` returns to yourself).

---

## Multiplayer and saving

- Up to **4 players**.
- One player is the **host**; the world runs on their machine. The host handles physics and health calculations.
- Join with **Steam** or **IP**.
- **Autosave** runs every 300 seconds (5 minutes).
- A **backup** is made when you delete a world.
- Worlds can be kept **locally** or synced to **Steam Cloud** — toggle this with the cloud icon in the world selection screen.

---

## Achievements

| Achievement | How to earn it |
|---|---|
| <img src="_media/sprites/ach-easy-crafting.png" alt="" class="wiki-sprite-inline" />**Easy Crafting** | Craft your first item. |
| <img src="_media/sprites/ach-first-blood.png" alt="" class="wiki-sprite-inline" />**First Blood** | Slay your first enemy. |
| <img src="_media/sprites/ach-monster-slayer.png" alt="" class="wiki-sprite-inline" />**Monster Slayer** | Slay every type of enemy. |
| <img src="_media/sprites/ach-master-miner.png" alt="" class="wiki-sprite-inline" />**Master Miner** | Break 100 blocks. |
| <img src="_media/sprites/ach-jewelers-apprentice.png" alt="" class="wiki-sprite-inline" />**Jeweler's Apprentice** | Break a diamond ore. |
| <img src="_media/sprites/ach-columbiome.png" alt="" class="wiki-sprite-inline" />**Christopher Columbiome** | Visit every type of biome. |
| <img src="_media/sprites/ach-deepbound.png" alt="" class="wiki-sprite-inline" />**Deepbound** | Visit the deepest area in the world. |
| <img src="_media/sprites/ach-dracula.png" alt="" class="wiki-sprite-inline" />**Lord Of The Vampires** | Defeat the Vampire King, Dracula. |
| <img src="_media/sprites/ach-celebiome.png" alt="" class="wiki-sprite-inline" />**Evliya Çelebiome** 🔒 | Visit all seven biomes. |
