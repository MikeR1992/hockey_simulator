"""
Blender 4.x Headless Asset Generator for 3v3 Hockey Simulator
=============================================================
Generates editable .blend source files AND web-ready .glb (glTF 2.0) 3D models:
  - models/skater.blend   & models/skater.glb
  - models/goalie.blend   & models/goalie.glb
  - models/goal_net.blend & models/goal_net.glb
  - models/puck.blend     & models/puck.glb

Coordinate Convention:
  - Built in Blender at 1 Blender unit = 1 rink unit (rink is 200 x 100).
  - Characters face +X in Blender (which exports to +X in Three.js with +Y Up
    and +Z to the player's right-hand stick side).
  - Named materials ('JerseyPrimary', 'JerseyTrim', 'CaptainGold', 'HelmetPrimary',
    'PantsDark', 'Skin', 'EquipmentDark', 'StickWood', 'StickTape', 'MetalBlade',
    'GoaliePadPrimary', 'GoalIronRed', 'GoalNetting') allow Three.js to recolor
    jerseys/helmets dynamically per team while keeping custom Blender edits intact.

Usage:
  blender --background --python scripts/generate_models.py
"""

import math
import os
import bpy
import bmesh


ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(ROOT_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_material(name, rgba, metallic=0.0, roughness=0.45):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if rgba[3] < 1.0:
            bsdf.inputs["Alpha"].default_value = rgba[3]
            if hasattr(mat, "blend_method"):
                mat.blend_method = "BLEND"
    return mat


def create_empty(name, loc=(0.0, 0.0, 0.0), parent=None):
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_size = 0.5
    obj.location = loc
    bpy.context.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def shade_smooth(obj):
    if obj.type != "MESH":
        return
    for poly in obj.data.polygons:
        poly.use_smooth = True


def add_bevel(obj, width=0.08, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(35)


def make_box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, bevel=0.08):
    mesh = bpy.data.meshes.new(name + "Mesh")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=2)
    shade_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def make_cylinder(name, r1, r2, depth, loc=(0, 0, 0), rot=(0, 0, 0), segments=20, mat=None, parent=None):
    bpy.ops.mesh.primitive_cone_add(
        vertices=segments,
        radius1=r1,
        radius2=r2,
        depth=depth,
        location=loc,
        rotation=rot,
    )
    obj = bpy.context.active_object
    obj.name = name
    if mat:
        obj.data.materials.append(mat)
    shade_smooth(obj)
    if parent:
        obj.parent = parent
        obj.matrix_parent_inverse.identity()
        obj.location = loc
        obj.rotation_euler = rot
    return obj


def make_uv_sphere(name, radius, scale=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=22,
        ring_count=14,
        radius=radius,
        location=loc,
        rotation=rot,
    )
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.transform.resize(value=scale)
    bpy.ops.object.mode_set(mode="OBJECT")
    if mat:
        obj.data.materials.append(mat)
    shade_smooth(obj)
    if parent:
        obj.parent = parent
        obj.matrix_parent_inverse.identity()
        obj.location = loc
        obj.rotation_euler = rot
    return obj


def save_blend_and_glb(stem):
    blend_path = os.path.join(MODELS_DIR, f"{stem}.blend")
    glb_path = os.path.join(MODELS_DIR, f"{stem}.glb")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
    )
    print(f"[OK] Saved {blend_path} and {glb_path}")


def build_shared_materials():
    return {
        "jersey": make_material("JerseyPrimary", (0.145, 0.388, 0.922, 1.0), metallic=0.05, roughness=0.58),
        "goalie_mask": make_material("GoalieMaskTeam", (0.145, 0.388, 0.922, 1.0), metallic=0.18, roughness=0.22),
        "cage_chrome": make_material("CageChrome", (0.94, 0.96, 1.0, 1.0), metallic=0.26, roughness=0.24),
        "trim": make_material("JerseyTrim", (0.96, 0.97, 0.99, 1.0), metallic=0.05, roughness=0.50),
        "gold": make_material("CaptainGold", (0.98, 0.75, 0.14, 1.0), metallic=0.55, roughness=0.28),
        "helmet": make_material("HelmetPrimary", (0.11, 0.30, 0.78, 1.0), metallic=0.18, roughness=0.26),
        "visor": make_material("VisorGlass", (0.68, 0.85, 0.98, 0.52), metallic=0.10, roughness=0.08),
        "pants": make_material("PantsDark", (0.09, 0.13, 0.22, 1.0), metallic=0.05, roughness=0.68),
        "skin": make_material("Skin", (0.93, 0.74, 0.60, 1.0), metallic=0.0, roughness=0.55),
        "equip": make_material("EquipmentDark", (0.08, 0.10, 0.14, 1.0), metallic=0.15, roughness=0.45),
        "stick": make_material("StickCarbon", (0.16, 0.18, 0.22, 1.0), metallic=0.35, roughness=0.32),
        "tape": make_material("StickTape", (0.95, 0.96, 0.98, 1.0), metallic=0.0, roughness=0.80),
        "blade": make_material("MetalBlade", (0.88, 0.91, 0.96, 1.0), metallic=0.45, roughness=0.22),
        "pad": make_material("GoaliePadPrimary", (0.96, 0.97, 0.99, 1.0), metallic=0.08, roughness=0.38),
    }


# =============================================================================
# 1. SKATER MODEL (models/skater.blend & models/skater.glb)
# =============================================================================
def build_skater():
    reset_scene()
    m = build_shared_materials()

    root = create_empty("SkaterRoot", (0, 0, 0))
    hip = create_empty("HipPivot", (0, 0, 3.15), parent=root)

    # Breezers (hockey shorts)
    make_box("PelvisPants", (1.35, 2.05, 1.05), loc=(0.0, 0.0, 0.15), mat=m["pants"], parent=hip, bevel=0.22)

    # Solid-color athletic sweater torso (no white stripes)
    torso = make_box("TorsoJersey", (1.52, 2.55, 2.25), loc=(0.12, 0.0, 1.55), rot=(0, math.radians(7), 0), mat=m["jersey"], parent=hip, bevel=0.32)

    # Captain 'C' badge (toggled in Three.js)
    make_box("CaptainBadge", (0.22, 0.52, 0.52), loc=(0.80, -0.62, 0.52), mat=m["gold"], parent=torso, bevel=0.05)

    # Head + Helmet + Visor
    head_piv = create_empty("HeadPivot", (0.26, 0.0, 2.95), parent=hip)
    make_uv_sphere("Head", 0.78, scale=(1.02, 0.95, 1.08), loc=(0.0, 0.0, 0.55), mat=m["skin"], parent=head_piv)
    make_uv_sphere("Helmet", 0.88, scale=(1.08, 1.02, 0.96), loc=(-0.03, 0.0, 0.72), mat=m["helmet"], parent=head_piv)
    make_box("HelmetVisor", (0.42, 1.38, 0.42), loc=(0.68, 0.0, 0.68), rot=(0, math.radians(12), 0), mat=m["visor"], parent=head_piv, bevel=0.08)

    # Legs + Solid-Color Socks + Skates (Left = +Y in Blender, Right = -Y in Blender)
    for side, y_sign in (("Left", 1.0), ("Right", -1.0)):
        leg_piv = create_empty(f"Leg{side}Pivot", (0.0, y_sign * 0.68, -0.15), parent=hip)
        make_cylinder(f"Thigh{side}", 0.46, 0.52, 1.25, loc=(0.0, 0.0, -0.62), mat=m["pants"], parent=leg_piv)
        make_cylinder(f"ShinSock{side}", 0.38, 0.46, 1.32, loc=(0.0, 0.0, -1.78), mat=m["jersey"], parent=leg_piv)
        # Skate boot + steel runner resting at Z=0
        make_box(f"SkateBoot{side}", (1.32, 0.64, 0.62), loc=(0.20, 0.0, -2.58), mat=m["equip"], parent=leg_piv, bevel=0.12)
        make_box(f"SkateBlade{side}", (1.52, 0.12, 0.26), loc=(0.22, 0.0, -2.92), mat=m["blade"], parent=leg_piv, bevel=0.02)

    # Left Arm (off-hand supporting/balancing)
    arm_l = create_empty("ArmLeftPivot", (0.18, 1.48, 2.38), parent=hip)
    make_cylinder("UpperArmLeft", 0.36, 0.42, 1.25, loc=(0.26, 0.18, -0.58), rot=(math.radians(-12), math.radians(-24), 0), mat=m["jersey"], parent=arm_l)
    make_box("GloveLeft", (0.68, 0.58, 0.62), loc=(0.65, 0.28, -1.25), mat=m["equip"], parent=arm_l, bevel=0.12)

    # Right Arm + Hockey Stick reaching forward onto the ice at x ~ +4.65
    arm_r = create_empty("ArmRightPivot", (0.22, -1.48, 2.38), parent=hip)
    make_cylinder("UpperArmRight", 0.36, 0.42, 1.25, loc=(0.35, -0.10, -0.58), rot=(math.radians(10), math.radians(-30), 0), mat=m["jersey"], parent=arm_r)
    make_box("GloveRight", (0.68, 0.58, 0.62), loc=(0.78, -0.18, -1.22), mat=m["equip"], parent=arm_r, bevel=0.12)

    stick_piv = create_empty("StickPivot", (0.82, -0.20, -1.22), parent=arm_r)
    dx, dy, dz = 3.20, 1.35, -4.08
    length = math.sqrt(dx * dx + dy * dy + dz * dz)
    rot_y = math.acos(dz / length)
    rot_z = math.atan2(dy, dx)
    shaft = bpy.data.meshes.new("StickShaftMesh")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(0.16, 0.12, length), verts=bm.verts)
    bm.to_mesh(shaft)
    bm.free()
    shaft_obj = bpy.data.objects.new("StickShaft", shaft)
    shaft_obj.location = (dx * 0.5, dy * 0.5, dz * 0.5)
    shaft_obj.rotation_mode = "ZYX"
    shaft_obj.rotation_euler = (0.0, rot_y, rot_z)
    bpy.context.collection.objects.link(shaft_obj)
    shaft_obj.data.materials.append(m["stick"])
    add_bevel(shaft_obj, width=0.02, segments=1)
    shaft_obj.parent = stick_piv

    # Stick blade flat on ice right at puck carry pocket
    make_box(
        "StickBlade",
        (1.35, 0.16, 0.42),
        loc=(dx + 0.52, dy + 0.12, dz + 0.04),
        rot=(0.0, 0.0, math.radians(18)),
        mat=m["tape"],
        parent=stick_piv,
        bevel=0.03,
    )

    save_blend_and_glb("skater")


# =============================================================================
# 2. GOALIE MODEL (models/goalie.blend & models/goalie.glb)
#    - Sculpted modern NHL-style team-colored goalie mask + chrome cat-eye cage
#    - 2-segment legs (Upper Thigh at PadPivot + Lower Butterfly Pad at KneePivot)
# =============================================================================
def build_goalie():
    reset_scene()
    m = build_shared_materials()

    root = create_empty("GoalieRoot", (0, 0, 0))
    hip = create_empty("HipPivot", (0, 0, 2.92), parent=root)

    # Wide Goalie Breezers & Solid-Color Bulky Chest Protector Jersey (no white stripes)
    make_box("GoaliePants", (1.62, 2.58, 1.12), loc=(0.0, 0.0, 0.12), mat=m["pants"], parent=hip, bevel=0.22)
    make_box("GoalieTorso", (1.82, 3.12, 2.26), loc=(0.22, 0.0, 1.44), rot=(0, math.radians(11), 0), mat=m["jersey"], parent=hip, bevel=0.34)

    # -------------------------------------------------------------------------
    # Modern Sculpted Goalie Mask (same glossy team color as jersey!)
    # -------------------------------------------------------------------------
    head_piv = create_empty("HeadPivot", (0.40, 0.0, 2.72), parent=hip)
    # Recessed dark face interior behind the cat-eye cage bars
    make_uv_sphere("MaskInterior", 0.76, scale=(1.02, 0.92, 1.00), loc=(0.08, 0.0, 0.56), mat=m["equip"], parent=head_piv)
    # Swept aerodynamic crown & skull backplate
    make_uv_sphere("GoalieMaskCrown", 0.90, scale=(1.22, 1.02, 0.90), loc=(-0.06, 0.0, 0.74), rot=(0, math.radians(-10), 0), mat=m["goalie_mask"], parent=head_piv)
    # Central raised forehead power-ridge (classic modern NHL mask contour)
    make_box("GoalieMaskRidge", (1.16, 0.52, 0.26), loc=(0.24, 0.0, 1.38), rot=(0, math.radians(16), 0), mat=m["goalie_mask"], parent=head_piv, bevel=0.09)
    # Aggressive brow lip above cage opening
    make_box("GoalieMaskBrow", (0.58, 1.50, 0.24), loc=(0.68, 0.0, 0.94), rot=(0, math.radians(18), 0), mat=m["goalie_mask"], parent=head_piv, bevel=0.07)
    # Angular cheek / temple flares framing the left & right sides of the cage
    for side, y_s in (("Left", 1.0), ("Right", -1.0)):
        make_box(
            f"GoalieMaskCheek{side}",
            (0.98, 0.34, 0.80),
            loc=(0.28, y_s * 0.72, 0.42),
            rot=(math.radians(y_s * -12), math.radians(14), math.radians(y_s * 10)),
            mat=m["goalie_mask"],
            parent=head_piv,
            bevel=0.08,
        )
    # Tapered pointed chin-cup dropping down over jaw/throat
    make_box("GoalieMaskChin", (0.64, 0.78, 0.58), loc=(0.66, 0.0, 0.06), rot=(0, math.radians(24), 0), mat=m["goalie_mask"], parent=head_piv, bevel=0.14)
    # Chrome Cat-Eye Wire Cage (perimeter rails + vertical chrome bars)
    make_box("GoalieCageTopRail", (0.14, 1.24, 0.09), loc=(0.85, 0.0, 0.80), mat=m["cage_chrome"], parent=head_piv, bevel=0.02)
    make_box("GoalieCageMidRail", (0.14, 1.26, 0.08), loc=(0.88, 0.0, 0.52), mat=m["cage_chrome"], parent=head_piv, bevel=0.02)
    make_box("GoalieCageBotRail", (0.14, 1.04, 0.09), loc=(0.83, 0.0, 0.26), mat=m["cage_chrome"], parent=head_piv, bevel=0.02)
    for idx, y_bar in enumerate((-0.48, -0.24, 0.0, 0.24, 0.48)):
        x_curve = 0.90 - abs(y_bar) * 0.14
        make_box(f"GoalieCageBar_{idx}", (0.10, 0.075, 0.58), loc=(x_curve, y_bar, 0.53), rot=(0, math.radians(8), 0), mat=m["cage_chrome"], parent=head_piv, bevel=0.015)
    # Clear Lexan throat guard dangler below the chin
    make_box("GoalieDangler", (0.12, 1.14, 0.42), loc=(0.64, 0.0, -0.26), rot=(0, math.radians(-14), 0), mat=m["visor"], parent=head_piv, bevel=0.04)

    # -------------------------------------------------------------------------
    # 2-Segment Articulated Goalie Legs (Thigh at PadPivot + Lower Pad at KneePivot)
    #   - Standing: crouched with forward thigh tilt & bent knees
    #   - Butterfly: knees drop together while lower leg pads flare horizontal outward!
    # -------------------------------------------------------------------------
    for side, y_sign in (("Left", 1.0), ("Right", -1.0)):
        # Segment 1: Upper Leg / Thigh Hip Joint (world Z = 2.88)
        pad_piv = create_empty(f"Pad{side}Pivot", (0.08, y_sign * 0.96, -0.04), parent=hip)
        make_cylinder(f"GoalieThigh{side}", 0.48, 0.55, 1.28, loc=(0.0, 0.0, -0.64), mat=m["pants"], parent=pad_piv)
        make_box(f"ThighPadFace{side}", (0.42, 1.02, 0.98), loc=(0.34, 0.0, -0.68), mat=m["pad"], parent=pad_piv, bevel=0.09)

        # Segment 2: Knee Joint -> Lower Shin + Wide Flat-Faced Butterfly Pad + Skate (world Z = 1.62)
        knee_piv = create_empty(f"Knee{side}Pivot", (0.0, 0.0, -1.26), parent=pad_piv)
        # Inner knee landing block
        make_box(f"KneeBlock{side}", (0.56, 0.42, 0.46), loc=(0.14, -y_sign * 0.24, -0.04), mat=m["pad"], parent=knee_piv, bevel=0.08)
        # Main lower butterfly pad (2.06 units tall -> stretches wide across the net when horizontal in butterfly!)
        make_box(f"LegPad{side}", (0.76, 1.12, 2.06), loc=(0.36, 0.0, -0.74), mat=m["pad"], parent=knee_piv, bevel=0.12)
        # Team-colored outer vertical roll along the outside edge of the pad
        make_box(f"LegPadStripe{side}", (0.80, 0.30, 2.00), loc=(0.38, y_sign * 0.43, -0.74), mat=m["jersey"], parent=knee_piv, bevel=0.06)
        # Angled boot scoop + goalie skate + cowling blade resting at Z = 0
        make_box(f"LegPadBoot{side}", (1.08, 1.06, 0.40), loc=(0.54, 0.0, -1.52), rot=(0, math.radians(14), 0), mat=m["pad"], parent=knee_piv, bevel=0.08)
        make_box(f"GoalieSkateBoot{side}", (1.26, 0.62, 0.42), loc=(0.22, 0.0, -1.42), mat=m["equip"], parent=knee_piv, bevel=0.08)
        make_box(f"GoalieSkateBlade{side}", (1.48, 0.14, 0.22), loc=(0.24, 0.0, -1.58), mat=m["blade"], parent=knee_piv, bevel=0.02)

    # Catching Trapper Glove (Left side, +Y)
    glove_piv = create_empty("GloveArmPivot", (0.32, 1.82, 1.92), parent=hip)
    make_cylinder("CatcherArm", 0.42, 0.46, 1.15, loc=(0.22, 0.25, -0.35), rot=(math.radians(-22), math.radians(-20), 0), mat=m["jersey"], parent=glove_piv)
    make_box("TrapperGlove", (0.48, 1.18, 1.28), loc=(0.68, 0.52, -0.52), rot=(math.radians(-15), math.radians(15), math.radians(-18)), mat=m["pad"], parent=glove_piv, bevel=0.14)
    make_box("TrapperPocket", (0.52, 0.55, 0.62), loc=(0.72, 0.68, -0.38), mat=m["jersey"], parent=glove_piv, bevel=0.06)

    # Blocker + Goalie Paddle Stick (Right side, -Y)
    blocker_piv = create_empty("BlockerArmPivot", (0.32, -1.82, 1.92), parent=hip)
    make_cylinder("BlockerArm", 0.42, 0.46, 1.15, loc=(0.25, -0.20, -0.45), rot=(math.radians(18), math.radians(-22), 0), mat=m["jersey"], parent=blocker_piv)
    make_box("BlockerBoard", (0.98, 0.42, 1.48), loc=(0.68, -0.48, -0.88), rot=(math.radians(12), math.radians(24), 0), mat=m["pad"], parent=blocker_piv, bevel=0.10)
    make_box("BlockerStripe", (1.00, 0.44, 0.42), loc=(0.69, -0.48, -0.88), rot=(math.radians(12), math.radians(24), 0), mat=m["jersey"], parent=blocker_piv, bevel=0.05)

    # Connected Goalie Paddle + Blade resting cleanly across the five-hole
    paddle = make_box("GoaliePaddle", (0.28, 0.22, 2.75), loc=(1.16, 0.24, -2.02), rot=(math.radians(-28), math.radians(-22), 0), mat=m["pad"], parent=blocker_piv, bevel=0.04)
    make_box("GoalieStickBlade", (1.45, 0.18, 0.46), loc=(0.52, 0.10, -1.42), rot=(math.radians(22), math.radians(18), math.radians(66)), mat=m["tape"], parent=paddle, bevel=0.04)

    save_blend_and_glb("goalie")


# =============================================================================
# 3. GOAL NET MODEL (models/goal_net.blend & models/goal_net.glb)
# =============================================================================
def build_goal_net():
    reset_scene()
    iron_red = make_material("GoalIronRed", (0.86, 0.15, 0.15, 1.0), metallic=0.45, roughness=0.28)
    base_white = make_material("GoalBaseWhite", (0.95, 0.97, 0.99, 1.0), metallic=0.1, roughness=0.45)
    net_mat = make_material("GoalNetting", (0.94, 0.96, 0.99, 0.36), metallic=0.0, roughness=0.75)

    root = create_empty("GoalNetRoot", (0, 0, 0))

    # Exact physics dimensions: posts at x=0, y=+-6.8; depth to x=-4.8; height=5.4
    half_w = 6.8
    depth = 4.8
    height = 5.4
    post_r = 0.36

    # Left & Right vertical goalposts + crossbar
    make_cylinder("PostLeft", post_r, post_r, height, loc=(0.0, half_w, height * 0.5), mat=iron_red, parent=root)
    make_cylinder("PostRight", post_r, post_r, height, loc=(0.0, -half_w, height * 0.5), mat=iron_red, parent=root)
    make_cylinder("Crossbar", post_r, post_r, half_w * 2 + post_r, loc=(0.0, 0.0, height), rot=(math.radians(90), 0, 0), mat=iron_red, parent=root)

    # Top shelf side bars + back crossbar + center spine
    shelf_d = depth * 0.72
    for y_s in (half_w, -half_w):
        make_cylinder(f"TopShelf_{y_s}", post_r * 0.8, post_r * 0.8, shelf_d, loc=(-shelf_d * 0.5, y_s, height), rot=(0, math.radians(90), 0), mat=iron_red, parent=root)
        make_cylinder(f"BaseRail_{y_s}", post_r * 0.9, post_r * 0.9, depth, loc=(-depth * 0.5, y_s * 0.96, 0.28), rot=(0, math.radians(90), 0), mat=base_white, parent=root)

    make_cylinder("TopBackBar", post_r * 0.8, post_r * 0.8, half_w * 1.88, loc=(-shelf_d, 0.0, height), rot=(math.radians(90), 0, 0), mat=iron_red, parent=root)
    make_cylinder("BackBottomBar", post_r * 0.95, post_r * 0.95, half_w * 1.92, loc=(-depth, 0.0, 0.28), rot=(math.radians(90), 0, 0), mat=base_white, parent=root)
    make_cylinder("CenterBackSpine", post_r * 0.75, post_r * 0.75, math.hypot(height - 0.28, depth - shelf_d), loc=(-(shelf_d + depth) * 0.5, 0.0, height * 0.52), rot=(0, math.atan2(depth - shelf_d, height - 0.28), 0), mat=iron_red, parent=root)

    # Semi-transparent mesh panels + crisp white cord grid ribs for unmistakable 3D hockey net look
    make_box("NetBackPanel", (0.08, half_w * 1.9, height - 0.25), loc=(-depth * 0.86, 0.0, height * 0.5), rot=(0, math.radians(-14), 0), mat=net_mat, parent=root, bevel=0)
    make_box("NetTopPanel", (shelf_d, half_w * 1.92, 0.08), loc=(-shelf_d * 0.5, 0.0, height - 0.04), mat=net_mat, parent=root, bevel=0)
    for side, y_s in (("L", half_w * 0.97), ("R", -half_w * 0.97)):
        make_box(f"NetSidePanel_{side}", (depth * 0.88, 0.08, height - 0.25), loc=(-depth * 0.44, y_s, height * 0.5), mat=net_mat, parent=root, bevel=0)

    save_blend_and_glb("goal_net")


# =============================================================================
# 4. PUCK MODEL (models/puck.blend & models/puck.glb)
# =============================================================================
def build_puck():
    reset_scene()
    rubber = make_material("PuckRubber", (0.01, 0.01, 0.015, 1.0), metallic=0.02, roughness=0.55)

    root = create_empty("PuckRoot", (0, 0, 0))
    puck = make_cylinder("PuckBody", 0.56, 0.56, 0.30, loc=(0, 0, 0.15), segments=28, mat=rubber, parent=root)
    add_bevel(puck, width=0.03, segments=2)

    save_blend_and_glb("puck")


if __name__ == "__main__":
    build_skater()
    build_goalie()
    build_goal_net()
    build_puck()
    print("=== All 3D Hockey Assets Generated Successfully ===")
