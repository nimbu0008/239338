# Puppet Studio v4 — Master Planning Blueprint (20 Female + 20 Male)

**Status:** Planning Lock Complete — **NO V4 HTML/code built yet** (awaiting user confirmation to build).  
**Base Engine:** `Emperador — 2.5D Puppet Studio v3` (`Swordsman`, `Chef`, `Emperador` kept + 20 Female `F01–F20` + 20 Male `M01–M20` added).

---

## Core Architecture Rules (Inherited from v3 + Hard-Lock Checklists)
1. **Head & Hair Layering:**
   - Rear temple/back hair (`drawSideHairBack`) renders **unclipped behind** the skull so the opaque head fill masks the inner area cleanly.
   - Main front hair / bangs / partings (`drawFrontHair`) render **clipped inside** the skull (`ctx.clip()`) with swept curved strand lines and crisp `#241822` ink separation.
   - **20 unique feminine hairstyles** (`F01–F20`) + **20 unique masculine hairstyles** (`M01–M20`) — zero duplicate silhouettes across all 40 characters.
2. **Torso Texture Wrapping (`clothesOnCylinder`):**
   - Each PNG wrap from `30 High-Detail Women's Torso Wrap.zip` and `60 Random Men's Torso Wrap.zip` is mapped onto the torso contour with `bodyDesignSlideX` cylindrical UV sliding + `bodyGrad` shading + `innerRimHighlight` + `#241822` outline.
3. **108 Modular Facial Expressions (`MODULAR_FACIAL_EXPRESSIONS_108`):**
   - Zero cringe faces — only poised, enthusiastic, confident, amused, stern, or sharp editorial combos.
   - `1.32×` mobile exaggeration, `4f` periodic blink, `4f` eyes-first gaze lead, and calibrated damped-spring balloon bounce (`ζ = 0.46`, `ωₙ = 21.0 rad/s`, `18 frames`) strictly on expression change.
4. **Limbs:**
   - Standard pill/tunic characters use relaxed `2-bone IK` pipe limbs (`PIPE_ARM_FLEX = 0.52`, `PIPE_LEG_FLEX = 0.45`, `flexScale = 0.42`, `bendSign = -side * 0.55`).
   - Long-robe/gown characters (`isRobe`) tuck shoes cleanly at `hemY + 4` (`legH = 0.045 * totalPx`).

---

## Part 1: 20 Female Characters (`F01`–`F20`)
**Source:** `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\30 High-Detail Women's Torso Wrap.zip` (all 20 filenames verified in archive).  
**Skin Tones:** Warm ivory, fair peach, golden honey, olive, sun-kissed tan, warm bronze, rose-beige (zero `#000000` skin).  
**Hair Color Mix:** 13 varied/dyed colors + 7 classic dark/espresso holds.

| ID | Verified Torso Wrap PNG | Feminine Hairstyle (Unique) | Hair Color | Skin Tone | 108-Matrix Expression |
| :--- | :--- | :--- | :--- | :--- | :--- |
| F01 | `Silk_crepe_and_leather_belt_13d4f487.png` | High sleek ponytail | Espresso dark | Warm ivory | `BROW_HAPPY / EYE_NEUTRAL / MOUTH_HAPPY` |
| F02 | `Fabric_texture_design_with_flora…_c3cd725e.png` | Soft side-swept waves | Copper auburn | Fair peach | `BROW_NEUTRAL / EYE_HAPPY / MOUTH_HAPPY` |
| F03 | `Embroidered_Chanderi_silk_fabric…_9e623c7c.png` | Braided crown updo | Warm chestnut | Golden honey | `BROW_SUSPICIOUS / EYE_NEUTRAL / MOUTH_SUSPICIOUS` |
| F04 | `Lavender_bouclé_tweed_fabric_tex…_91051ad8.png` | French bob with bangs | Lavender ash | Cool porcelain | `BROW_HAPPY / EYE_HAPPY / MOUTH_HAPPY` |
| F05 | `Cotton_twill_apparel_texture_design_eab000bd.png` | Messy space buns | Honey blonde | Sun-kissed tan | `BROW_ANGRY / EYE_NEUTRAL / MOUTH_SUSPICIOUS` |
| F06 | `Merino_wool_and_denim_texture_2b9513ad.png` | Long curtain bangs | Dark mocha | Olive medium | `BROW_NEUTRAL / EYE_SUSPICIOUS / MOUTH_NEUTRAL` |
| F07 | `Fabric_sheet_with_pinstripes_and…_50060633.png` | Sharp asymmetrical lob | Slate silver | Fair neutral | `BROW_SUSPICIOUS / EYE_ANGRY / MOUTH_SUSPICIOUS` |
| F08 | `Fabric_sheet_with_lace_collar_d849c034.png` | Twin low pigtails | Rose gold | Cream peach | `BROW_HAPPY / EYE_NEUTRAL / MOUTH_HAPPY` |
| F09 | `Fabric_sheet_with_geometric_motifs_f6509cd8.png` | Sculpted finger waves | Burgundy plum | Warm bronze | `BROW_ANGRY / EYE_HAPPY / MOUTH_HAPPY` |
| F10 | `White_linen_garment_texture_e7e279a5.png` | Textured shag cut | Champagne flax | Sand beige | `BROW_NEUTRAL / EYE_HAPPY / MOUTH_NEUTRAL` |
| F11 | `Terracotta_linen_garment_flat_te…_9022177b.png` | Voluminous blowout | Terracotta copper | Golden tan | `BROW_HAPPY / EYE_SUSPICIOUS / MOUTH_HAPPY` |
| F12 | `Velvet_dress_texture_design_6853648c.png` | Classic chignon bun | Obsidian dark | Warm ivory | `BROW_SUSPICIOUS / EYE_NEUTRAL / MOUTH_NEUTRAL` |
| F13 | `Green_satin_dress_texture_design_28c41f1b.png` | Side-parted cascade | Sage emerald | Soft olive | `BROW_HAPPY / EYE_HAPPY / MOUTH_SUSPICIOUS` |
| F14 | `Saffron_mustard_fabric_dress_design_50b829c1.png` | Half-up braided cascade | Caramel amber | Rich honey | `BROW_ANGRY / EYE_NEUTRAL / MOUTH_HAPPY` |
| F15 | `Cashmere_wool_garment_texture_de…_30cb2377.png` | Wispy Hime cut | Deep espresso | Fair rose | `BROW_NEUTRAL / EYE_NEUTRAL / MOUTH_SUSPICIOUS` |
| F16 | `Ruby_red_fabric_design_texture_9f7e4d6d.png` | Hollywood pin curls | Berry wine | Warm bronze | `BROW_SUSPICIOUS / EYE_ANGRY / MOUTH_HAPPY` |
| F17 | `Vintage_polka_dot_dress_texture_5b89d71c.png` | Retro flip ends | Soft chestnut | Peach cream | `BROW_HAPPY / EYE_HAPPY / MOUTH_HAPPY` |
| F18 | `Royal_blue_silk_brocade_garment_fe9c87d8.png` | Sleek collarbone crop | Midnight ink | Fair olive | `BROW_ANGRY / EYE_SUSPICIOUS / MOUTH_NEUTRAL` |
| F19 | `Tartan_skirt_silk_shirt_texture_8904fec0.png` | Double Dutch braids | Auburn ginger | Freckled ivory | `BROW_HAPPY / EYE_NEUTRAL / MOUTH_SUSPICIOUS` |
| F20 | `Chunky_wool_sweater_texture_layout_0184f08d.png` | Cozy claw-clip twist | Ash brown | Warm sand | `BROW_NEUTRAL / EYE_HAPPY / MOUTH_HAPPY` |

---

## Part 2: 20 Male Characters (`M01`–`M20`)
**Source:** `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\60 Random Men's Torso Wrap.zip` (all 20 filenames verified in archive, including `M19` and `M20` filled directly from the 60-item ZIP!).

| ID | Verified Torso Wrap PNG | Masculine Hairstyle (Unique) | Hair Color | Skin Tone / Shading | 108-Matrix Expression |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M01 | `Charcoal_suit_fabric_texture_design_87181e5f.png` | Side-part executive | Charcoal black | Fair cool (soft slate) | `BROW_NEUTRAL / EYE_NEUTRAL / MOUTH_NEUTRAL` |
| M02 | `Charcoal_wool_suit_texture_pattern_f281470a.png` | Slicked-back undercut | Dark espresso | Warm olive (medium) | `BROW_SUSPICIOUS / EYE_SUSPICIOUS / MOUTH_SUSPICIOUS` |
| M03 | `Coat_fabric_texture_and_design_121cfade.png` | Swept trench fringe | Chestnut brown | Golden tan (warm) | `BROW_NEUTRAL / EYE_HAPPY / MOUTH_NEUTRAL` |
| M04 | `Cobalt_blue_fabric_texture_sheet_e3e85775.png` | Textured crew crop | Ash brown | Fair neutral (light) | `BROW_HAPPY / EYE_NEUTRAL / MOUTH_HAPPY` |
| M05 | `Cobalt-blue_and_black_apparel_te…_4f356aed.png` | High skin-fade crop | Jet black | Bronze (deep warm) | `BROW_ANGRY / EYE_ANGRY / MOUTH_NEUTRAL` |
| M06 | `Corduroy_fabric_sheet_texture_de…_08a9605c.png` | Curly mid-taper | Auburn walnut | Warm olive (overlap M02) | `BROW_HAPPY / EYE_HAPPY / MOUTH_SUSPICIOUS` |
| M07 | `Black_leather_fabric_texture_design_1a1dc913.png` | Quiff pompadour | Raven black | Sun-kissed tan | `BROW_ANGRY / EYE_NEUTRAL / MOUTH_SUSPICIOUS` |
| M08 | `Brown_tweed_fabric_flat_texture_6f8eb939.png` | Classic parted comb-over | Warm sand-brown | Fair ivory (warm) | `BROW_SUSPICIOUS / EYE_NEUTRAL / MOUTH_HAPPY` |
| M09 | `Fabric_texture_with_tweed_and_591c01fa.png` | Scholarly side-swept | Dark mahogany | Warm tan (medium) | `BROW_NEUTRAL / EYE_SUSPICIOUS / MOUTH_SUSPICIOUS` |
| M10 | `Fabric_texture_with_zipper_and_cacb7864.png` | Sporty textured fringe | Deep navy-black | Golden honey | `BROW_HAPPY / EYE_NEUTRAL / MOUTH_HAPPY` |
| M11 | `Fabric_texture_with_zipper_and_d12634ce.png` | Brushed-back biker crop | Pitch black | Olive-bronze (overlap M05) | `BROW_ANGRY / EYE_ANGRY / MOUTH_ANGRY` |
| M12 | `Geometric_camo_fabric_clothing_d…_812de6c4.png` | Buzz / tactical fade | Olive-charcoal | Deep umber (rich) | `BROW_ANGRY / EYE_SUSPICIOUS / MOUTH_NEUTRAL` |
| M13 | `Green_velvet_tuxedo_fabric_texture_e9c2d6d4.png` | Center-parted wave | Espresso black | Fair peach | `BROW_SUSPICIOUS / EYE_HAPPY / MOUTH_SUSPICIOUS` |
| M14 | `Maroon_polo_shirt_fabric_texture_99b5d9f7.png` | Short Ivy League crop | Medium brown | Golden tan (overlap M03) | `BROW_NEUTRAL / EYE_HAPPY / MOUTH_HAPPY` |
| M15 | `Maroon_polo_shirt_fabric_texture_b5d8a678.png` | Tapered side-swept | Dark cocoa | Warm bronze | `BROW_SUSPICIOUS / EYE_NEUTRAL / MOUTH_NEUTRAL` |
| M16 | `Dusty_slate_blue_twill_texture_3233d47c.png` | Messy textured crop | Slate-brown | Cool ivory | `BROW_HAPPY / EYE_NEUTRAL / MOUTH_SUSPICIOUS` |
| M17 | `Fabric_sheet_texture_design_1965c658.png` | Crisp preppy part | Chestnut dark | Medium olive | `BROW_NEUTRAL / EYE_NEUTRAL / MOUTH_HAPPY` |
| M18 | `Fabric_sheet_texture_design_ac960c96.png` | Wind-swept skater fringe | Dirty blonde | Fair sun-lit | `BROW_HAPPY / EYE_HAPPY / MOUTH_HAPPY` |
| M19 | `Burgundy_velvet_tuxedo_texture_d…_b641debd.png` | Low burst fade | Dark brown | Deep umber | `BROW_ANGRY / EYE_NEUTRAL / MOUTH_HAPPY` |
| M20 | `Cotton_trench_coat_fabric_texture_6e46b618.png` | Soft layered mop | Ash espresso | Warm sand | `BROW_NEUTRAL / EYE_HAPPY / MOUTH_SUSPICIOUS` |
