# Paw Defense � Idea Bank
Generated: 2026-07-21 � Mode: From-scratch (GDD + CraftPix asset kit; no game code yet)

## Snapshot
**Paw Defense** is a planned mobile lane-based tower defense (PvZ-style) built around the CraftPix cartoon cat defense pack: 15 shooter cats, CatGuardian tank, CatBoxing melee, 8 regular enemies, 7 bosses, 3 bullet art variants, ShootFx/ExplosionFx, 5 zone backgrounds, and a full mobile meta UI (coins/gems, shop, upgrades, add-ons, daily, ads). The GDD is asset-locked and honest about gaps � wave logic, collision, lane grid, pathfinding, audio, and narrative are all unbuilt. Target stack for this workspace is **Phaser 4 + TypeScript**. Content volume of *art* is rich; *designed* unit/enemy identity and economy numbers are still blank � so this bank leans hard into concrete roles, MVP combat loop, and meta definitions rather than �add more cats.�

## Quick index � by priority

### Now
| ID | Title | Category | System |
|---|---|---|---|
| I001 | Five-lane placement grid | System | Combat |
| I002 | Right-to-left lane walkers | System | Enemies |
| I003 | Projectile pool + hit detection | System | Combat |
| I004 | Wave table + boss milestones | System | Waves |
| I005 | Coin economy for placement | System | Economy |
| I006 | Win/lose boundary checks | System | Combat |
| I007 | Wire ShootFx + ExplosionFx | Polish | Juice |
| I008 | Base HP bar (0Bar�5Bar) | Feature | UI |
| I009 | Squad select before stage | Feature | Units |
| I010 | Differentiated shooter roles (3 archetypes) | Feature | Units |
| I011 | Map CatGuardian / CatBoxing roles | Feature | Units |
| I012 | Assign 3 bullet types to archetypes | Feature | Combat |
| I013 | Landing ? LevelMap ? Stage shell | System | UI |
| I014 | Pause overlay with resume | Feature | UI |
| I015 | Soft placeholders for missing SFX | Patch-Fix | Audio |
| I016 | Data-driven unit/enemy stats files | System | Architecture |
| I017 | First playable: Area1, 5 waves, 4 units | Feature | Combat |

### Next
| ID | Title | Category | System |
|---|---|---|---|
| I018 | EnemyReg role kit (speed/armor/swarm) | Feature | Enemies |
| I019 | Boss telegraphs using long Attack frames | Feature | Enemies |
| I020 | Sun/coin drip over time | Feature | Economy |
| I021 | Soft unit unlock via LockedCatBox | Feature | Progression |
| I022 | Green / Orange / Locked level nodes | Feature | Progression |
| I023 | 3-star unit upgrades (Up0�3) | System | Progression |
| I024 | Define 8 add-on effects | System | Meta |
| I025 | Define 7 shop items | System | Economy |
| I026 | Dual currency rules (coins vs gems) | System | Economy |
| I027 | Daily reward calendar | Feature | Meta |
| I028 | Ad-reward gem grant stub | Feature | Meta |
| I029 | WaveBar progress UI | Feature | UI |
| I030 | WinBonus coin/gem payout curve | Feature | Economy |
| I031 | Settings: music / SFX / vibration | Feature | UI |
| I032 | Tab nav (Home / Cat / Shop / Addon) | Feature | UI |
| I033 | Screen shake + hit-stop on kills | Polish | Juice |
| I034 | Placement ghost + invalid slot flash | Polish | UX |
| I035 | Lane crowding / stacking rules | Feature | Combat |
| I036 | Target priority (nearest / lowest HP / boss) | Feature | Combat |
| I037 | WallIcon as placeable barricade | Feature | Units |
| I038 | Area2�5 stage variant params | Feature | Waves |
| I039 | Save/load roster + currency | System | SaveLoad |
| I040 | Onboarding first-run tips | Feature | UX |

### Later
| ID | Title | Category | System |
|---|---|---|---|
| I041 | Per-zone BGM + full SFX pack | Feature | Audio |
| I042 | Survival endless after campaign | Feature | Modes |
| I043 | Daily challenge seeded waves | Feature | Modes |
| I044 | Narrative �Cat Kingdom� framing | Wildcard | Narrative |
| I045 | Co-op assist ghost placements | Wildcard | Modes |
| I046 | CatBoxing combo meter | Wildcard | Combat |
| I047 | Enemy that plants decoy towers | Wildcard | Enemies |
| I048 | Reverse defense: play as invaders | Wildcard | Modes |
| I049 | LiveOps event skins / seasonal map | Wildcard | Meta |
| I050 | Accessibility: colorblind + large UI | Feature | UX |
| I051 | Soft currency sink: cosmetic idle poses | Feature | Meta |
| I052 | Boss raid weekly (multi-phase) | Feature | Enemies |
| I053 | Auto-battle / skip-wave for grind | Feature | UX |
| I054 | Clan / share squad codes | Wildcard | Meta |
| I055 | Procedural wave composer from enemy kit | System | Waves |
| I056 | Spine runtime polish (blend, skin swaps) | Polish | Units |
| I057 | Performance: object pools everywhere | Patch-Fix | Architecture |
| I058 | Offline progress / reconnect safety | Patch-Fix | SaveLoad |
| I059 | Tutorial mission with forced placements | Feature | UX |
| I060 | Difficulty modifiers (faster waves, fewer coins) | Feature | Progression |
| I061 | �Nap time� slow-mo power from add-on | Wildcard | Combat |
| I062 | Mirror lane events (both sides spawn) | Wildcard | Waves |
| I063 | Photo mode freeze-frame WinPopUp | Polish | Juice |
| I064 | Help screen wired to BtnHelp | Feature | UI |
| I065 | Unit sell / refund mid-battle | Feature | Economy |

## Quick index � by system
| System | Idea IDs |
|---|---|
| Combat | I001, I003, I006, I012, I017, I035, I036, I046, I061 |
| Enemies | I002, I018, I019, I047, I052 |
| Waves | I004, I038, I055, I062 |
| Units | I009, I010, I011, I037, I056 |
| Economy | I005, I020, I025, I026, I030, I065 |
| Progression | I021, I022, I023, I060 |
| Meta | I024, I027, I028, I049, I051, I054 |
| UI | I008, I013, I014, I029, I031, I032, I064 |
| UX | I034, I040, I050, I053, I059 |
| Juice | I007, I033, I063 |
| Audio | I015, I041 |
| SaveLoad | I039, I058 |
| Architecture | I016, I057 |
| Modes | I042, I043, I045, I048 |
| Narrative | I044 |

## Full idea bank

### Features

#### I008 � Base HP bar (0Bar�5Bar)
- **Priority:** Now
- **System:** UI
- **What it is:** Drive the six existing bar sprites from remaining base integrity so players see fail state before the lose popup.
- **Why it fits:** GDD already ships `0Bar.png`�`5Bar.png`; lose condition is �enemy reaches left edge� � HP bar makes that legible.
- **Rough effort:** S � sprite swap on threshold

#### I009 � Squad select before stage
- **Priority:** Now
- **System:** Units
- **What it is:** Before battle, pick N cats from unlocked roster (start with 4�6 slots) shown via `Icon_Cat` / LockedCatBox states.
- **Why it fits:** 15 shooters + 2 specials need a loadout step or early stages drown in choice.
- **Rough effort:** M � UI + unlock filter

#### I010 � Differentiated shooter roles (3 archetypes)
- **Priority:** Now
- **System:** Units
- **What it is:** Map Character1�15 onto three data archetypes early: **Glass DPS** (fast fire, low HP), **Balanced**, **Heavy** (slow, high damage) so roster variety is mechanical, not only visual.
- **Why it fits:** Assets are distinct skins with identical Idle/Shoot states � without roles, 15 cats are reskins.
- **Rough effort:** M � stats table + tuning

#### I011 � Map CatGuardian / CatBoxing roles
- **Priority:** Now
- **System:** Units
- **What it is:** CatGuardian = high HP, blocks lane, weak/no ranged; CatBoxing = short range melee, high attack vs enemies in adjacent tile.
- **Why it fits:** Animations already imply tank vs brawler; GDD calls them special unit types.
- **Rough effort:** M � separate combat behaviors

#### I012 � Assign 3 bullet types to archetypes
- **Priority:** Now
- **System:** Combat
- **What it is:** Bind the three `Artboard 1` bullet sprites to archetype (or element: pierce / splash / single-target) so projectile art means something.
- **Why it fits:** Three confirmed bullet sprites are an unused design lever.
- **Rough effort:** S�M � projectile variants + one splash path

#### I014 � Pause overlay with resume
- **Priority:** Now
- **System:** UI
- **What it is:** Mid-stage pause using `BgPaused.png` + resume/quit.
- **Why it fits:** Asset exists; mobile players need interrupt safety.
- **Rough effort:** S

#### I017 � First playable: Area1, 5 waves, 4 units
- **Priority:** Now
- **System:** Combat
- **What it is:** Vertical slice � Area1 background, 4 starter units (2 shooters + Guardian + Boxing), EnemyReg1�3, one mid-boss, full win/lose popups.
- **Why it fits:** Unlocks playtesting before meta/shop sprawl.
- **Rough effort:** L � but scoped as MVP

#### I018 � EnemyReg role kit (speed/armor/swarm)
- **Priority:** Next
- **System:** Enemies
- **What it is:** Assign EnemyReg1�8 concrete kits: scout (fast/fragile), brute (slow/tanky), swarm (cheap numbers), armored (reduced bullet damage), etc.
- **Why it fits:** Eight walkers with identical state machines need mechanical identity.
- **Rough effort:** M

#### I019 � Boss telegraphs using long Attack frames
- **Priority:** Next
- **System:** Enemies
- **What it is:** Use bosses� long Attack animations as wind-ups (stun lane / smash CatGuardian / spawn adds) so players can react.
- **Why it fits:** Bosses have far more Attack/Dead frames � wasted if they�re just fat walkers.
- **Rough effort:** M�L

#### I020 � Sun/coin drip over time
- **Priority:** Next
- **System:** Economy
- **What it is:** Passive coin income per second + kill bounties so placement pacing feels like classic lane TD.
- **Why it fits:** CoinBar implies spend during battle; without drip, early game stalls.
- **Rough effort:** S

#### I021 � Soft unit unlock via LockedCatBox
- **Priority:** Next
- **System:** Progression
- **What it is:** Unlock new cats on stage clears / star goals; LockedCatBox shows next unlock tease.
- **Why it fits:** LockedCatBox + LockedLevel confirm gating is part of the loop.
- **Rough effort:** M

#### I022 � Green / Orange / Locked level nodes
- **Priority:** Next
- **System:** Progression
- **What it is:** LevelMap nodes swap GreenLevel / OrangeLvl / LockedLevel by campaign progress.
- **Why it fits:** UI states already authored.
- **Rough effort:** S�M

#### I027 � Daily reward calendar
- **Priority:** Next
- **System:** Meta
- **What it is:** Simple 7-day escalating coin/gem grant behind `DaillyIcon`.
- **Why it fits:** Retention asset is present; logic is missing.
- **Rough effort:** M

#### I028 � Ad-reward gem grant stub
- **Priority:** Next
- **System:** Meta
- **What it is:** `OrangeBTNAds` grants gems via a stub (or rewarded-ad SDK later); show loading state with `OrangeBTNAdsLoad`.
- **Why it fits:** Monetization UI is in the pack; don�t wire real ads until core loop is fun.
- **Rough effort:** S (stub) / L (SDK)

#### I029 � WaveBar progress UI
- **Priority:** Next
- **System:** UI
- **What it is:** Fill `WaveBar` from current wave / total waves.
- **Why it fits:** HUD asset exists; reduces �how much left?� anxiety.
- **Rough effort:** S

#### I030 � WinBonus coin/gem payout curve
- **Priority:** Next
- **System:** Economy
- **What it is:** Stage clear pays coins (and occasional gems) scaled by stars / leftover base HP; show on `WinBonus`.
- **Why it fits:** WinBonus asset implies end-of-stage reward presentation.
- **Rough effort:** S�M

#### I031 � Settings: music / SFX / vibration
- **Priority:** Next
- **System:** UI
- **What it is:** Wire SettingBtn toggles to mute flags + navigator.vibrate stub.
- **Why it fits:** On/Off button pairs already exist.
- **Rough effort:** S

#### I032 � Tab nav (Home / Cat / Shop / Addon)
- **Priority:** Next
- **System:** UI
- **What it is:** Bottom tab bar using Icon_home / Icon_Cat / Icon_Shop / Icon_Addon with Active/on states.
- **Why it fits:** Meta flow chart depends on quick screen hopping.
- **Rough effort:** M

#### I035 � Lane crowding / stacking rules
- **Priority:** Next
- **System:** Combat
- **What it is:** Decide whether multiple units share a cell, max per lane, and whether enemies can overtake stalled attackers.
- **Why it fits:** Without stacking rules, placement feels muddy on mobile.
- **Rough effort:** M

#### I036 � Target priority (nearest / lowest HP / boss)
- **Priority:** Next
- **System:** Combat
- **What it is:** Per-unit targeting modes so Heavy prefers bosses, Glass prefers nearest, etc.
- **Why it fits:** Turns shooter archetypes into real counterplay.
- **Rough effort:** M

#### I037 � WallIcon as placeable barricade
- **Priority:** Next
- **System:** Units
- **What it is:** Cheap non-attacking wall unit (or Guardian-lite) unlocked via WallIcon tab/slot.
- **Why it fits:** WallIcon is AVM-inferred only � defining it closes a design hole.
- **Rough effort:** M

#### I038 � Area2�5 stage variant params
- **Priority:** Next
- **System:** Waves
- **What it is:** Each Area changes enemy mix, coin drip rate, and boss pick � not just background swap.
- **Why it fits:** Five zones are wasted if only cosmetic.
- **Rough effort:** M

#### I040 � Onboarding first-run tips
- **Priority:** Next
- **System:** UX
- **What it is:** 3�4 coach marks: place unit, wait for coins, protect left edge, open shop after win.
- **Why it fits:** No story assets; UX must teach the loop.
- **Rough effort:** M

#### I041 � Per-zone BGM + full SFX pack
- **Priority:** Later
- **System:** Audio
- **What it is:** External audio: shoot, hit, explode, UI tap, coin, win/lose, 5 zone loops.
- **Why it fits:** Procurement checklist #1�2; toggles already exist.
- **Rough effort:** L (sourcing + integration)

#### I042 � Survival endless after campaign
- **Priority:** Later
- **System:** Modes
- **What it is:** Post-clear mode with escalating EnemyReg density and rotating bosses.
- **Why it fits:** No mode assets � but wave system can extend cheaply once solid.
- **Rough effort:** M�L

#### I043 � Daily challenge seeded waves
- **Priority:** Later
- **System:** Modes
- **What it is:** One shared daily seed with fixed squad restrictions and leaderboard-optional score.
- **Why it fits:** Pairs with DailyIcon retention without needing new art.
- **Rough effort:** M

#### I050 � Accessibility: colorblind + large UI
- **Priority:** Later
- **System:** UX
- **What it is:** High-contrast HUD option, larger tap targets, optional number labels on currency bars.
- **Why it fits:** Mobile casual audience; Passion One UI can be hard on small screens.
- **Rough effort:** M

#### I051 � Soft currency sink: cosmetic idle poses
- **Priority:** Later
- **System:** Meta
- **What it is:** Spend surplus coins on idle flair (tint, hat stub) so economy doesn�t inflate forever.
- **Why it fits:** 15 cats invite collection vanity without new combat balance risk.
- **Rough effort:** L

#### I052 � Boss raid weekly (multi-phase)
- **Priority:** Later
- **System:** Enemies
- **What it is:** One boss with 2�3 HP phases swapping Attack patterns; weekly reset rewards gems.
- **Why it fits:** Seven bosses support rotation without new spines.
- **Rough effort:** L

#### I053 � Auto-battle / skip-wave for grind
- **Priority:** Later
- **System:** UX
- **What it is:** After clearing a stage once, allow accelerated or auto-place for farming.
- **Why it fits:** Mobile retention when meta upgrades gate progress.
- **Rough effort:** M�L

#### I059 � Tutorial mission with forced placements
- **Priority:** Later
- **System:** UX
- **What it is:** Scripted Area1 intro that forces Guardian then a shooter so roles teach themselves.
- **Why it fits:** Complements I040 with interactive teaching.
- **Rough effort:** M

#### I060 � Difficulty modifiers (faster waves, fewer coins)
- **Priority:** Later
- **System:** Progression
- **What it is:** Optional hard flags on cleared levels for bonus gems.
- **Why it fits:** Extends 5-zone campaign lifespan.
- **Rough effort:** M

#### I064 � Help screen wired to BtnHelp
- **Priority:** Later
- **System:** UI
- **What it is:** Static rules panel: lanes, coins, specials, bosses.
- **Why it fits:** BtnHelp exists; story gap means help must carry clarity.
- **Rough effort:** S

#### I065 � Unit sell / refund mid-battle
- **Priority:** Later
- **System:** Economy
- **What it is:** Long-press unit to sell for partial coins (PvZ-style) to recover from bad placement.
- **Why it fits:** Softens early learning without new art.
- **Rough effort:** M

### Patches & Fixes

#### I015 � Soft placeholders for missing SFX
- **Priority:** Now
- **System:** Audio
- **What it is:** Hook mute-aware AudioManager with silent/no-op or generated beeps until real assets arrive � never crash on missing keys.
- **Why it fits:** Audio is ASSET GAP but toggles are live UI; prevent future null-audio bugs.
- **Rough effort:** S

#### I057 � Performance: object pools everywhere
- **Priority:** Later
- **System:** Architecture
- **What it is:** Pool bullets, enemies, ShootFx, ExplosionFx from day one of vertical slice hardening.
- **Why it fits:** Mobile + wave spam will hitch without pools.
- **Rough effort:** M

#### I058 � Offline progress / reconnect safety
- **Priority:** Later
- **System:** SaveLoad
- **What it is:** Atomic local save of currency/unlocks; don�t grant ad rewards twice on crash.
- **Why it fits:** Meta currencies invite save scum / double-grant bugs.
- **Rough effort:** M

### Polish

#### I007 � Wire ShootFx + ExplosionFx
- **Priority:** Now
- **System:** Juice
- **What it is:** Play muzzle flash on every shot and ExplosionFx on every kill � even before fancy particles.
- **Why it fits:** Highest-ROI use of confirmed VFX assets; GDD design guideline #1.
- **Rough effort:** S

#### I033 � Screen shake + hit-stop on kills
- **Priority:** Next
- **System:** Juice
- **What it is:** Tiny camera shake on boss hits; 2�3 frame hit-stop on ExplosionFx.
- **Why it fits:** Cartoon combat reads �juicy� without new art.
- **Rough effort:** S

#### I034 � Placement ghost + invalid slot flash
- **Priority:** Next
- **System:** UX
- **What it is:** Semi-transparent unit preview on drag/tap; red flash if lane full or can�t afford.
- **Why it fits:** Touch placement is the primary control � clarity is the game.
- **Rough effort:** M

#### I056 � Spine runtime polish (blend, skin swaps)
- **Priority:** Later
- **System:** Units
- **What it is:** Smooth Idle?Shoot blends; optional tint skins for upgrade tiers.
- **Why it fits:** Pack is Spine-ready; frame pops will look cheap otherwise.
- **Rough effort:** M�L

#### I063 � Photo mode freeze-frame WinPopUp
- **Priority:** Later
- **System:** Juice
- **What it is:** Brief slow-mo before WinPopUp so ExplosionFx + lineup are readable.
- **Why it fits:** Cheap celebration using existing win UI.
- **Rough effort:** S

### Systems

#### I001 � Five-lane placement grid
- **Priority:** Now
- **System:** Combat
- **What it is:** Data model for 5 horizontal lanes � N columns; valid slots for shooters / Guardian / Boxing.
- **Why it fits:** AVM gap #36; everything else hangs on this.
- **Rough effort:** M

#### I002 � Right-to-left lane walkers
- **Priority:** Now
- **System:** Enemies
- **What it is:** Enemies spawn right, Walk along lane, Attack on contact, Dead on HP?0.
- **Why it fits:** AVM gap #37; matches side-profile walk cycles.
- **Rough effort:** M

#### I003 � Projectile pool + hit detection
- **Priority:** Now
- **System:** Combat
- **What it is:** Spawn bullets on Shoot frame event; collide with first enemy in lane (or splash radius).
- **Why it fits:** AVM gap #35; three bullet arts need a pipeline.
- **Rough effort:** M

#### I004 � Wave table + boss milestones
- **Priority:** Now
- **System:** Waves
- **What it is:** JSON/TS wave definitions: enemy id, count, spawn delay, optional boss at wave N.
- **Why it fits:** AVM gap #34; unlocks content authoring without code changes.
- **Rough effort:** M

#### I005 � Coin economy for placement
- **Priority:** Now
- **System:** Economy
- **What it is:** Unit costs, CoinBar HUD bind, reject place if insufficient funds.
- **Why it fits:** Core combat-layer resource; CoinBar is primary HUD.
- **Rough effort:** S�M

#### I006 � Win/lose boundary checks
- **Priority:** Now
- **System:** Combat
- **What it is:** Clear stage when waves empty and no living enemies; lose when enemy crosses left bound (or base HP 0).
- **Why it fits:** WinPopUp / LosePopUp need authoritative triggers.
- **Rough effort:** S

#### I013 � Landing ? LevelMap ? Stage shell
- **Priority:** Now
- **System:** UI
- **What it is:** Scene flow matching GDD flowchart using LandingScreen, LevelMap, Area backgrounds.
- **Why it fits:** Scaffolding for all meta and combat scenes.
- **Rough effort:** M

#### I016 � Data-driven unit/enemy stats files
- **Priority:** Now
- **System:** Architecture
- **What it is:** Central `units.json` / `enemies.json` / `waves/` � art keys, HP, DPS, cost, projectile type � consumed by Phaser scenes.
- **Why it fits:** 15+15 entities will otherwise hardcode chaos; matches 4-layer Data habit for Phaser work.
- **Rough effort:** M

#### I023 � 3-star unit upgrades (Up0�3)
- **Priority:** Next
- **System:** Progression
- **What it is:** Per-cat upgrade path Up0?Up3 boosting HP/damage/fire rate; cost in coins; Uplogo icons for upgrade type flavor.
- **Why it fits:** CatUpgradeScreen assets are ready; long-term retention pillar.
- **Rough effort:** M�L

#### I024 � Define 8 add-on effects
- **Priority:** Next
- **System:** Meta
- **What it is:** Author concrete effects for AddonIcon1�8, e.g. +start coins, +fire rate, Guardian HP, Boxing damage, boss damage amp, coin drip, revive once, starting wall.
- **Why it fits:** Icons exist with zero design data � blank is a trap.
- **Rough effort:** M (design) + M (implement)

#### I025 � Define 7 shop items
- **Priority:** Next
- **System:** Economy
- **What it is:** Map ShopIcon1�7 to consumables / unlocks / boosts with rarity boxes (Blue/Orange/Green/Yellow).
- **Why it fits:** ShopScreen is hollow without item definitions.
- **Rough effort:** M

#### I026 � Dual currency rules (coins vs gems)
- **Priority:** Next
- **System:** Economy
- **What it is:** Coins = earned & spent in battle/upgrades; gems = scarce, for shop skips / premium unlocks / ad rewards � never required for core clears.
- **Why it fits:** F2P-friendly reading of CoinIcon + GemsIcon; avoids paywall feel.
- **Rough effort:** S (rules) / M (enforcement)

#### I039 � Save/load roster + currency
- **Priority:** Next
- **System:** SaveLoad
- **What it is:** Persist unlocks, upgrade stars, add-on loadout, coins/gems, level progress locally.
- **Why it fits:** Meta layer is pointless without persistence.
- **Rough effort:** M

#### I055 � Procedural wave composer from enemy kit
- **Priority:** Later
- **System:** Waves
- **What it is:** Generate waves from budget + role tags once hand-authored tables exist.
- **Why it fits:** Extends 5 zones without hand-writing hundreds of waves.
- **Rough effort:** L

### Wildcard

#### I044 � Narrative �Cat Kingdom� framing
- **Priority:** Later
- **System:** Narrative
- **What it is:** Lightweight flavor text per Area (no cutscene art) � why cats fight cats � shown on LevelMap ribbons.
- **Why it fits:** Story is ASSET GAP; text-only avoids new illustration cost.
- **Rough effort:** S�M (writing)

#### I045 � Co-op assist ghost placements
- **Priority:** Later
- **System:** Modes
- **What it is:** Friend�s last clear leaves ghost unit placements as temporary helpers (asynchronous).
- **Why it fits:** Social without real-time netcode; unusual for this genre pack.
- **Rough effort:** L

#### I046 � CatBoxing combo meter
- **Priority:** Later
- **System:** Combat
- **What it is:** Successful melee hits fill a meter that triggers a lane-clear uppercut (reuses Fight frames sped up).
- **Why it fits:** Gives Boxing a fantasy beyond �melee shooter.�
- **Rough effort:** M

#### I047 � Enemy that plants decoy towers
- **Priority:** Later
- **System:** Enemies
- **What it is:** A Reg or Boss that briefly spawns fake cat silhouettes eating shots (visual: tinted Character idle).
- **Why it fits:** Genre twist using existing character art as decoys.
- **Rough effort:** L

#### I048 � Reverse defense: play as invaders
- **Priority:** Later
- **System:** Modes
- **What it is:** Occasional mode where you choose enemy waves and AI places defenders � puzzle/sandbox.
- **Why it fits:** Fully flips the pack�s assumption; high novelty, low art need.
- **Rough effort:** L

#### I049 � LiveOps event skins / seasonal map
- **Priority:** Later
- **System:** Meta
- **What it is:** Recolor Area backgrounds + limited gem shop bundle for events.
- **Why it fits:** Mobile liveops without new Spine work.
- **Rough effort:** L

#### I054 � Clan / share squad codes
- **Priority:** Later
- **System:** Meta
- **What it is:** Export base64 squad+addon codes for friends to try.
- **Why it fits:** Theorycrafting for 15-cat roster; near-zero art.
- **Rough effort:** M

#### I061 � �Nap time� slow-mo power from add-on
- **Priority:** Later
- **System:** Combat
- **What it is:** Once-per-battle add-on that slows all enemies for 5s (cats yawn VFX via scale bounce).
- **Why it fits:** On-theme panic button; distinct from damage add-ons.
- **Rough effort:** M

#### I062 � Mirror lane events (both sides spawn)
- **Priority:** Later
- **System:** Waves
- **What it is:** Rare waves spawn enemies from left *and* right; base sits center � breaks habitual aiming.
- **Why it fits:** Experimental; needs camera/layout rethink � park as Later.
- **Rough effort:** L

## Openspec-ready shortlist
Curated from the `Now`/`Next` ideas above � concrete enough to paste into an `openspec propose` and adjust.

### Five-lane combat foundation (I001 + I002 + I003 + I006)
**Why**
Without a lane grid, walker pathing, projectiles, and win/lose bounds, none of the CraftPix combat art can be playtested. These four close the GDD�s core ASSET GAPs.

**What Changes**
- Add a data-driven 5-lane � N-column placement grid
- Spawn EnemyReg walkers right?left with Walk/Attack/Dead state switches
- Pool projectiles with lane hit detection; trigger win/lose ? WinPopUp / LosePopUp
- Bind base integrity to 0Bar�5Bar (I008 can ship in the same change)

**Impact**
- Affected systems: Combat, Enemies, UI
- Affected files/areas (if known): new Phaser scenes/systems under `src/` (project not scaffolded yet); consume `Json Atlas/Enemies/**`, `Png/Bullets/**`, `Png/Ui/WinPopUp.png`, `LosePopUp.png`, `0Bar�5Bar.png`

### Wave tables + Area1 vertical slice (I004 + I017)
**Why**
Hand-authored waves unlock content iteration; a single Area1 slice proves the loop in 2�4 minutes before shop/meta sprawl.

**What Changes**
- Introduce `waves/*.json` (enemy id, count, delay, boss flag)
- Ship Area1 with ~5 waves, EnemyReg1�3, one EnemyBos milestone
- Limit starter roster to 4 units for the slice

**Impact**
- Affected systems: Waves, Combat, Units
- Affected files/areas: `Png/Area/Area1.png`, enemy atlases Reg 1�3 + one Boss, Character atlases for starters

### Shooter archetypes + specials + bullets (I010 + I011 + I012)
**Why**
Fifteen shooters will feel identical unless stats and projectile types create roles; Guardian/Boxing need non-shooter rules immediately.

**What Changes**
- Author unit stats mapping C1�15 ? Glass / Balanced / Heavy
- Implement CatGuardian block-tank and CatBoxing melee range
- Map three Artboard bullets to pierce / single / splash (or archetype)

**Impact**
- Affected systems: Units, Combat
- Affected files/areas: `units` data; `Spine/Cat Guardian`, `Spine/Cat Boxing`; `Png/Bullets/**`

### Coin drip + placement economy (I005 + I020)
**Why**
Placement without income pacing stalls; CoinBar must mean something in-battle.

**What Changes**
- Unit costs + CoinBar binding + reject unaffordable places
- Passive coin drip + kill bounties tunable per stage

**Impact**
- Affected systems: Economy, Combat, UI
- Affected files/areas: `Png/Ui/CoinBar.png`, `CoinIcon.png`, AddBtn placement flow

### Scene shell + pause (I013 + I014)
**Why**
Landing ? map ? stage is the GDD flowchart; pause is required for mobile.

**What Changes**
- Phaser scenes: LandingScreen, LevelMap, Battle
- Pause overlay using BgPaused with resume/quit

**Impact**
- Affected systems: UI
- Affected files/areas: `Png/Ui/LandingScreen.png`, `LevelMap.png`, `BgPaused.png`

### Juice pass: ShootFx + ExplosionFx (+ optional hit-stop) (I007 + I033)
**Why**
Confirmed VFX assets are the cheapest path to �this feels like a game.�

**What Changes**
- Play Fx2 on shot; ExplosionFx on death
- Optional small shake / hit-stop on kills

**Impact**
- Affected systems: Juice, Combat
- Affected files/areas: `Json Atlas/ShootFx`, `Json Atlas/Explosion`

### Data-driven stats + AudioManager stub (I016 + I015)
**Why**
Scales to 30+ entities and prevents missing-audio crashes before SFX exist.

**What Changes**
- `units.json` / `enemies.json` consumed by combat
- AudioManager with mute flags and no-op/missing-key safety matching settings toggles

**Impact**
- Affected systems: Architecture, Audio
- Affected files/areas: new `data/` folder; settings UI buttons

### Define add-ons + shop items (I024 + I025 + I026)
**Why**
Meta screens are art-complete but design-empty � defining them now prevents random late-game inventing.

**What Changes**
- Design doc + data for AddonIcon1�8 effects
- Design doc + data for ShopIcon1�7 with rarity boxes
- Codify coins vs gems spend rules (gems never required for campaign clears)

**Impact**
- Affected systems: Meta, Economy
- Affected files/areas: `AddonScreen.png`, `ShopScreen.png`, icon sets 1�8 / 1�7

### Progression: unlocks + level node states (I021 + I022)
**Why**
LockedCatBox and LockedLevel only matter if clears gate content.

**What Changes**
- Unlock cats on stage milestones
- LevelMap node states Green / Orange / Locked from save progress

**Impact**
- Affected systems: Progression, UI
- Affected files/areas: `LevelMap.png`, `GreenLevel.png`, `OrangeLvl.png`, `LockedLevel.png`, `LockedCatBox.png`

### Dual-currency persistence (I039 + I030)
**Why**
WinBonus and meta upgrades need saved currency and a clear payout curve.

**What Changes**
- Local save: coins, gems, unlocks, upgrades, add-on loadout, level progress
- WinBonus payout scaled by performance

**Impact**
- Affected systems: SaveLoad, Economy
- Affected files/areas: `WinBonus.png`, currency HUD bars
