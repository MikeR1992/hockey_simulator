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
# 1. SKATER BASE RIG & GENERIC SKATER (models/skater.blend & models/skater.glb)
# =============================================================================
def build_skater_rig(m, skin_mat=None, body_w=1.0, head_radius=0.78, head_scale=(1.02, 0.95, 1.08)):
    skin = skin_mat or m["skin"]
    root = create_empty("SkaterRoot", (0, 0, 0))
    hip = create_empty("HipPivot", (0, 0, 3.15), parent=root)

    # Breezers (hockey shorts)
    make_box("PelvisPants", (1.35, 2.05 * body_w, 1.05), loc=(0.0, 0.0, 0.15), mat=m["pants"], parent=hip, bevel=0.22)

    # Solid-color athletic sweater torso (no white stripes)
    torso = make_box("TorsoJersey", (1.52, 2.55 * body_w, 2.25), loc=(0.12, 0.0, 1.55), rot=(0, math.radians(7), 0), mat=m["jersey"], parent=hip, bevel=0.32)

    # Captain 'C' badge (toggled in Three.js)
    make_box("CaptainBadge", (0.22, 0.52, 0.52), loc=(0.80, -0.62 * body_w, 0.52), mat=m["gold"], parent=torso, bevel=0.05)

    # Head Pivot + Base Head Sphere
    head_piv = create_empty("HeadPivot", (0.26, 0.0, 2.95), parent=hip)
    make_uv_sphere("Head", head_radius, scale=head_scale, loc=(0.0, 0.0, 0.55), mat=skin, parent=head_piv)

    # Legs + Solid-Color Socks + Skates (Left = +Y in Blender, Right = -Y in Blender)
    for side, y_sign in (("Left", 1.0), ("Right", -1.0)):
        leg_piv = create_empty(f"Leg{side}Pivot", (0.0, y_sign * 0.68 * body_w, -0.15), parent=hip)
        make_cylinder(f"Thigh{side}", 0.46, 0.52, 1.25, loc=(0.0, 0.0, -0.62), mat=m["pants"], parent=leg_piv)
        make_cylinder(f"ShinSock{side}", 0.38, 0.46, 1.32, loc=(0.0, 0.0, -1.78), mat=m["jersey"], parent=leg_piv)
        make_box(f"SkateBoot{side}", (1.32, 0.64, 0.62), loc=(0.20, 0.0, -2.58), mat=m["equip"], parent=leg_piv, bevel=0.12)
        make_box(f"SkateBlade{side}", (1.52, 0.12, 0.26), loc=(0.22, 0.0, -2.92), mat=m["blade"], parent=leg_piv, bevel=0.02)

    # Left Arm (off-hand supporting/balancing)
    arm_l = create_empty("ArmLeftPivot", (0.18, 1.48 * body_w, 2.38), parent=hip)
    make_cylinder("UpperArmLeft", 0.36, 0.42, 1.25, loc=(0.26, 0.18, -0.58), rot=(math.radians(-12), math.radians(-24), 0), mat=m["jersey"], parent=arm_l)
    make_box("GloveLeft", (0.68, 0.58, 0.62), loc=(0.65, 0.28, -1.25), mat=m["equip"], parent=arm_l, bevel=0.12)

    # Right Arm + Hockey Stick reaching forward onto the ice at x ~ +4.65
    arm_r = create_empty("ArmRightPivot", (0.22, -1.48 * body_w, 2.38), parent=hip)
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

    make_box(
        "StickBlade",
        (1.35, 0.16, 0.42),
        loc=(dx + 0.52, dy + 0.12, dz + 0.04),
        rot=(0.0, 0.0, math.radians(18)),
        mat=m["tape"],
        parent=stick_piv,
        bevel=0.03,
    )
    return root, hip, head_piv


def add_face_features(head_piv, skin_mat, eye_mat, brow_mat=None):
    make_box("Nose", (0.22, 0.18, 0.24), loc=(0.78, 0.0, 0.54), rot=(0, math.radians(-10), 0), mat=skin_mat, parent=head_piv, bevel=0.06)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_uv_sphere(f"Eye_{side}", 0.085, loc=(0.73, y_s * 0.25, 0.64), mat=eye_mat, parent=head_piv)
        if brow_mat:
            make_box(f"Brow_{side}", (0.12, 0.24, 0.07), loc=(0.74, y_s * 0.26, 0.76), rot=(math.radians(y_s * -6), 0, 0), mat=brow_mat, parent=head_piv, bevel=0.02)


def build_skater():
    reset_scene()
    m = build_shared_materials()
    _, _, head_piv = build_skater_rig(m)
    make_uv_sphere("Helmet", 0.88, scale=(1.08, 1.02, 0.96), loc=(-0.03, 0.0, 0.72), mat=m["helmet"], parent=head_piv)
    make_box("HelmetVisor", (0.42, 1.38, 0.42), loc=(0.68, 0.0, 0.68), rot=(0, math.radians(12), 0), mat=m["visor"], parent=head_piv, bevel=0.08)
    save_blend_and_glb("skater")


# =============================================================================
# 2. GOALIE BASE RIG & GENERIC GOALIE (models/goalie.blend & models/goalie.glb)
# =============================================================================
def build_goalie_rig(m):
    root = create_empty("GoalieRoot", (0, 0, 0))
    hip = create_empty("HipPivot", (0, 0, 2.92), parent=root)

    make_box("GoaliePants", (1.62, 2.58, 1.12), loc=(0.0, 0.0, 0.12), mat=m["pants"], parent=hip, bevel=0.22)
    make_box("GoalieTorso", (1.82, 3.12, 2.26), loc=(0.22, 0.0, 1.44), rot=(0, math.radians(11), 0), mat=m["jersey"], parent=hip, bevel=0.34)

    head_piv = create_empty("HeadPivot", (0.40, 0.0, 2.72), parent=hip)
    make_uv_sphere("MaskInterior", 0.76, scale=(1.02, 0.92, 1.00), loc=(0.08, 0.0, 0.56), mat=m["equip"], parent=head_piv)
    make_uv_sphere("GoalieMaskCrown", 0.90, scale=(1.22, 1.02, 0.90), loc=(-0.06, 0.0, 0.74), rot=(0, math.radians(-10), 0), mat=m["goalie_mask"], parent=head_piv)
    make_box("GoalieMaskRidge", (1.16, 0.52, 0.26), loc=(0.24, 0.0, 1.38), rot=(0, math.radians(16), 0), mat=m["goalie_mask"], parent=head_piv, bevel=0.09)
    make_box("GoalieMaskBrow", (0.58, 1.50, 0.24), loc=(0.68, 0.0, 0.94), rot=(0, math.radians(18), 0), mat=m["goalie_mask"], parent=head_piv, bevel=0.07)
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
    make_box("GoalieMaskChin", (0.64, 0.78, 0.58), loc=(0.66, 0.0, 0.06), rot=(0, math.radians(24), 0), mat=m["goalie_mask"], parent=head_piv, bevel=0.14)
    make_box("GoalieCageTopRail", (0.14, 1.24, 0.09), loc=(0.85, 0.0, 0.80), mat=m["cage_chrome"], parent=head_piv, bevel=0.02)
    make_box("GoalieCageMidRail", (0.14, 1.26, 0.08), loc=(0.88, 0.0, 0.52), mat=m["cage_chrome"], parent=head_piv, bevel=0.02)
    make_box("GoalieCageBotRail", (0.14, 1.04, 0.09), loc=(0.83, 0.0, 0.26), mat=m["cage_chrome"], parent=head_piv, bevel=0.02)
    for idx, y_bar in enumerate((-0.48, -0.24, 0.0, 0.24, 0.48)):
        x_curve = 0.90 - abs(y_bar) * 0.14
        make_box(f"GoalieCageBar_{idx}", (0.10, 0.075, 0.58), loc=(x_curve, y_bar, 0.53), rot=(0, math.radians(8), 0), mat=m["cage_chrome"], parent=head_piv, bevel=0.015)
    make_box("GoalieDangler", (0.12, 1.14, 0.42), loc=(0.64, 0.0, -0.26), rot=(0, math.radians(-14), 0), mat=m["visor"], parent=head_piv, bevel=0.04)

    for side, y_sign in (("Left", 1.0), ("Right", -1.0)):
        pad_piv = create_empty(f"Pad{side}Pivot", (0.08, y_sign * 0.96, -0.04), parent=hip)
        make_cylinder(f"GoalieThigh{side}", 0.48, 0.55, 1.28, loc=(0.0, 0.0, -0.64), mat=m["pants"], parent=pad_piv)
        make_box(f"ThighPadFace{side}", (0.42, 1.02, 0.98), loc=(0.34, 0.0, -0.68), mat=m["pad"], parent=pad_piv, bevel=0.09)

        knee_piv = create_empty(f"Knee{side}Pivot", (0.0, 0.0, -1.26), parent=pad_piv)
        make_box(f"KneeBlock{side}", (0.56, 0.42, 0.46), loc=(0.14, -y_sign * 0.24, -0.04), mat=m["pad"], parent=knee_piv, bevel=0.08)
        make_box(f"LegPad{side}", (0.76, 1.12, 2.06), loc=(0.36, 0.0, -0.74), mat=m["pad"], parent=knee_piv, bevel=0.12)
        make_box(f"LegPadStripe{side}", (0.80, 0.30, 2.00), loc=(0.38, y_sign * 0.43, -0.74), mat=m["jersey"], parent=knee_piv, bevel=0.06)
        make_box(f"LegPadBoot{side}", (1.08, 1.06, 0.40), loc=(0.54, 0.0, -1.52), rot=(0, math.radians(14), 0), mat=m["pad"], parent=knee_piv, bevel=0.08)
        make_box(f"GoalieSkateBoot{side}", (1.26, 0.62, 0.42), loc=(0.22, 0.0, -1.42), mat=m["equip"], parent=knee_piv, bevel=0.08)
        make_box(f"GoalieSkateBlade{side}", (1.48, 0.14, 0.22), loc=(0.24, 0.0, -1.58), mat=m["blade"], parent=knee_piv, bevel=0.02)

    glove_piv = create_empty("GloveArmPivot", (0.32, 1.82, 1.92), parent=hip)
    make_cylinder("CatcherArm", 0.42, 0.46, 1.15, loc=(0.22, 0.25, -0.35), rot=(math.radians(-22), math.radians(-20), 0), mat=m["jersey"], parent=glove_piv)
    make_box("TrapperGlove", (0.48, 1.18, 1.28), loc=(0.68, 0.52, -0.52), rot=(math.radians(-15), math.radians(15), math.radians(-18)), mat=m["pad"], parent=glove_piv, bevel=0.14)
    make_box("TrapperPocket", (0.52, 0.55, 0.62), loc=(0.72, 0.68, -0.38), mat=m["jersey"], parent=glove_piv, bevel=0.06)

    blocker_piv = create_empty("BlockerArmPivot", (0.32, -1.82, 1.92), parent=hip)
    make_cylinder("BlockerArm", 0.42, 0.46, 1.15, loc=(0.25, -0.20, -0.45), rot=(math.radians(18), math.radians(-22), 0), mat=m["jersey"], parent=blocker_piv)
    make_box("BlockerBoard", (0.98, 0.42, 1.48), loc=(0.68, -0.48, -0.88), rot=(math.radians(12), math.radians(24), 0), mat=m["pad"], parent=blocker_piv, bevel=0.10)
    make_box("BlockerStripe", (1.00, 0.44, 0.42), loc=(0.69, -0.48, -0.88), rot=(math.radians(12), math.radians(24), 0), mat=m["jersey"], parent=blocker_piv, bevel=0.05)

    paddle = make_box("GoaliePaddle", (0.28, 0.22, 2.75), loc=(1.16, 0.24, -2.02), rot=(math.radians(-28), math.radians(-22), 0), mat=m["pad"], parent=blocker_piv, bevel=0.04)
    make_box("GoalieStickBlade", (1.45, 0.18, 0.46), loc=(0.52, 0.10, -1.42), rot=(math.radians(22), math.radians(18), math.radians(66)), mat=m["tape"], parent=paddle, bevel=0.04)
    return root, hip, head_piv


def build_goalie():
    reset_scene()
    m = build_shared_materials()
    build_goalie_rig(m)
    save_blend_and_glb("goalie")


# =============================================================================
# 3. CUSTOM FELLOWSHIP CHARACTER MODELS (Team Blue & Team Red)
# =============================================================================
def build_aragorn():
    """Aragorn: Long wavy raven-black shoulder-length hair + Ranger beard/mustache."""
    reset_scene()
    m = build_shared_materials()
    hair_black = make_material("HairAragornBlack", (0.022, 0.024, 0.030, 1.0), metallic=0.04, roughness=0.46)
    beard_scruff = make_material("BeardAragornDark", (0.055, 0.045, 0.038, 1.0), metallic=0.02, roughness=0.65)
    eye_dark = make_material("EyeDark", (0.02, 0.02, 0.025, 1.0), metallic=0.0, roughness=0.35)

    _, _, head_piv = build_skater_rig(m)
    add_face_features(head_piv, m["skin"], eye_dark, hair_black)

    # Top parted black crown hair
    make_uv_sphere("AragornHairCrown", 0.85, scale=(1.05, 1.04, 0.92), loc=(-0.09, 0.0, 0.80), mat=hair_black, parent=head_piv)
    # Center-parted front locks framing temples while leaving face & eyes open
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"AragornFrontLock_{side}", (0.50, 0.24, 0.66), loc=(0.24, y_s * 0.68, 0.56), rot=(math.radians(y_s * 8), math.radians(10), math.radians(y_s * -10)), mat=hair_black, parent=head_piv, bevel=0.09)
        # Shoulder-length wavy black side locks
        make_box(f"AragornSideMane_{side}", (0.66, 0.32, 1.30), loc=(-0.10, y_s * 0.73, 0.05), rot=(math.radians(y_s * -7), math.radians(-8), 0), mat=hair_black, parent=head_piv, bevel=0.12)
    # Thick shoulder-length flowing black hair down the back
    make_box("AragornBackMane", (0.58, 1.54, 1.44), loc=(-0.58, 0.0, 0.04), rot=(0, math.radians(-12), 0), mat=hair_black, parent=head_piv, bevel=0.16)

    # Ranger scruff / facial hair (mustache + short rugged jawline scruff & goatee)
    make_box("AragornMustache", (0.22, 0.54, 0.12), loc=(0.76, 0.0, 0.36), mat=beard_scruff, parent=head_piv, bevel=0.04)
    make_box("AragornJawBeard", (0.62, 1.00, 0.32), loc=(0.44, 0.0, 0.06), mat=beard_scruff, parent=head_piv, bevel=0.10)
    make_box("AragornChinGoatee", (0.28, 0.44, 0.32), loc=(0.71, 0.0, 0.03), mat=beard_scruff, parent=head_piv, bevel=0.08)

    save_blend_and_glb("aragorn")


def build_legolas():
    """Legolas: Sleek long golden-yellow Elven hair down his back + Elven ears + clean-shaven."""
    reset_scene()
    m = build_shared_materials()
    elf_skin = make_material("SkinElf", (0.94, 0.76, 0.62, 1.0), metallic=0.0, roughness=0.50)
    hair_gold = make_material("HairLegolasYellow", (0.94, 0.74, 0.12, 1.0), metallic=0.06, roughness=0.38)
    eye_dark = make_material("EyeDark", (0.03, 0.08, 0.18, 1.0), metallic=0.0, roughness=0.30)

    _, _, head_piv = build_skater_rig(m, skin_mat=elf_skin)
    add_face_features(head_piv, elf_skin, eye_dark, hair_gold)

    # Sleek pulled-back golden crown
    make_uv_sphere("LegolasHairCrown", 0.85, scale=(1.08, 1.02, 0.92), loc=(-0.09, 0.0, 0.80), mat=hair_gold, parent=head_piv)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        # Pointed Elven ears peeking out on each side
        make_box(f"ElfEar_{side}", (0.34, 0.16, 0.24), loc=(0.02, y_s * 0.80, 0.58), rot=(math.radians(y_s * 18), math.radians(-22), math.radians(y_s * -16)), mat=elf_skin, parent=head_piv, bevel=0.04)
        # Twin Elven temple braids sweeping back
        make_box(f"LegolasBraid_{side}", (0.96, 0.20, 0.20), loc=(-0.14, y_s * 0.74, 0.62), rot=(0, math.radians(-10), math.radians(y_s * 8)), mat=hair_gold, parent=head_piv, bevel=0.06)
        # Sleek golden locks draping forward over shoulders
        make_box(f"LegolasShoulderLock_{side}", (0.28, 0.24, 1.05), loc=(0.18, y_s * 0.66, -0.18), rot=(0, math.radians(8), 0), mat=hair_gold, parent=head_piv, bevel=0.08)

    # Extra-long golden-yellow Elven hair cascading down his back
    make_box("LegolasLongBackHair", (0.48, 1.46, 2.25), loc=(-0.68, 0.0, -0.38), rot=(0, math.radians(-12), 0), mat=hair_gold, parent=head_piv, bevel=0.16)
    make_box("LegolasBackBraidCenter", (0.26, 0.34, 2.35), loc=(-0.86, 0.0, -0.42), rot=(0, math.radians(-12), 0), mat=hair_gold, parent=head_piv, bevel=0.08)

    save_blend_and_glb("legolas")


def build_boromir():
    """Boromir: Collar-length chestnut-brown hair + brown Gondorian beard & mustache."""
    reset_scene()
    m = build_shared_materials()
    hair_brown = make_material("HairBoromirBrown", (0.15, 0.068, 0.025, 1.0), metallic=0.03, roughness=0.52)
    beard_brown = make_material("BeardBoromirBrown", (0.18, 0.082, 0.030, 1.0), metallic=0.02, roughness=0.60)
    eye_dark = make_material("EyeDark", (0.02, 0.02, 0.025, 1.0), metallic=0.0, roughness=0.35)

    _, _, head_piv = build_skater_rig(m)
    add_face_features(head_piv, m["skin"], eye_dark, hair_brown)

    # Center-parted warm brown hair (slightly shorter than Aragorn's long black mane)
    make_uv_sphere("BoromirHairCrown", 0.85, scale=(1.05, 1.04, 0.93), loc=(-0.06, 0.0, 0.78), mat=hair_brown, parent=head_piv)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"BoromirTempleWave_{side}", (0.56, 0.28, 0.65), loc=(0.30, y_s * 0.62, 0.58), rot=(math.radians(y_s * 8), math.radians(12), math.radians(y_s * -10)), mat=hair_brown, parent=head_piv, bevel=0.10)
        make_box(f"BoromirSideHair_{side}", (0.64, 0.32, 0.98), loc=(-0.08, y_s * 0.73, 0.22), rot=(math.radians(y_s * -5), math.radians(-6), 0), mat=hair_brown, parent=head_piv, bevel=0.10)
    make_box("BoromirBackHair", (0.54, 1.48, 1.08), loc=(-0.54, 0.0, 0.20), rot=(0, math.radians(-10), 0), mat=hair_brown, parent=head_piv, bevel=0.14)

    # Gondorian brownish mustache & full trimmed beard
    make_box("BoromirMustache", (0.25, 0.62, 0.16), loc=(0.76, 0.0, 0.36), mat=beard_brown, parent=head_piv, bevel=0.05)
    make_box("BoromirJawBeard", (0.68, 1.08, 0.44), loc=(0.46, 0.0, 0.10), mat=beard_brown, parent=head_piv, bevel=0.12)
    make_box("BoromirChinBeard", (0.34, 0.54, 0.38), loc=(0.72, 0.0, 0.02), mat=beard_brown, parent=head_piv, bevel=0.09)

    save_blend_and_glb("boromir")


def build_gimli():
    """Gimli: Classic movie Dwarven steel-and-bronze helmet + brownish-reddish hair & long braided beard."""
    reset_scene()
    m = build_shared_materials()
    hair_auburn = make_material("HairGimliAuburn", (0.28, 0.058, 0.015, 1.0), metallic=0.03, roughness=0.62)
    helm_steel = make_material("GimliHelmSteel", (0.22, 0.24, 0.27, 1.0), metallic=0.55, roughness=0.30)
    helm_bronze = make_material("GimliHelmBronze", (0.60, 0.36, 0.09, 1.0), metallic=0.58, roughness=0.28)
    eye_dark = make_material("EyeDark", (0.02, 0.02, 0.025, 1.0), metallic=0.0, roughness=0.35)

    _, _, head_piv = build_skater_rig(m)
    add_face_features(head_piv, m["skin"], eye_dark, hair_auburn)

    # Classic Movie Dwarven Helmet (domed steel crown + bronze Dwarven crest, brow band, nose guard & cheek plates)
    make_uv_sphere("GimliHelmDome", 0.90, scale=(1.08, 1.06, 1.04), loc=(-0.02, 0.0, 0.88), mat=helm_steel, parent=head_piv)
    make_box("GimliHelmCrest", (1.38, 0.28, 0.38), loc=(0.04, 0.0, 1.56), rot=(0, math.radians(6), 0), mat=helm_bronze, parent=head_piv, bevel=0.07)
    make_box("GimliHelmBrowBand", (0.94, 1.68, 0.26), loc=(0.36, 0.0, 0.86), mat=helm_bronze, parent=head_piv, bevel=0.06)
    make_box("GimliHelmNoseGuard", (0.20, 0.22, 0.44), loc=(0.86, 0.0, 0.66), mat=helm_bronze, parent=head_piv, bevel=0.04)
    make_box("GimliHelmNeckFlange", (0.48, 1.66, 0.52), loc=(-0.56, 0.0, 0.48), rot=(0, math.radians(-18), 0), mat=helm_steel, parent=head_piv, bevel=0.07)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"GimliCheekGuard_{side}", (0.68, 0.26, 0.68), loc=(0.44, y_s * 0.76, 0.48), rot=(math.radians(y_s * -8), math.radians(10), 0), mat=helm_bronze, parent=head_piv, bevel=0.06)

    # Brownish-reddish hair flowing out from beneath the back & sides of his Dwarven helmet
    make_box("GimliBackHair", (0.54, 1.62, 0.92), loc=(-0.60, 0.0, -0.02), rot=(0, math.radians(-14), 0), mat=hair_auburn, parent=head_piv, bevel=0.14)

    # Thick bushy mustache + LONG braided brownish-reddish beard cascading down over his chest!
    make_box("GimliMustache", (0.36, 1.02, 0.26), loc=(0.82, 0.0, 0.34), mat=hair_auburn, parent=head_piv, bevel=0.09)
    make_box("GimliBeardUpper", (0.62, 1.24, 0.72), loc=(0.64, 0.0, -0.06), mat=hair_auburn, parent=head_piv, bevel=0.16)
    make_box("GimliBeardMid", (0.52, 1.02, 0.82), loc=(0.76, 0.0, -0.62), rot=(0, math.radians(8), 0), mat=hair_auburn, parent=head_piv, bevel=0.14)
    # Long central & twin braided beard tails + bronze Dwarven beard clasps
    make_box("GimliBeardBraidCenter", (0.38, 0.44, 0.78), loc=(0.84, 0.0, -1.18), rot=(0, math.radians(10), 0), mat=hair_auburn, parent=head_piv, bevel=0.10)
    make_box("GimliBeardClaspCenter", (0.42, 0.48, 0.14), loc=(0.84, 0.0, -1.02), rot=(0, math.radians(10), 0), mat=helm_bronze, parent=head_piv, bevel=0.03)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"GimliBeardBraid_{side}", (0.34, 0.30, 0.68), loc=(0.80, y_s * 0.34, -1.08), rot=(math.radians(y_s * -5), math.radians(10), 0), mat=hair_auburn, parent=head_piv, bevel=0.08)

    save_blend_and_glb("gimli")


def add_hobbit_curls(head_piv, hair_mat, skin_mat):
    """Sculpts lush clustered Hobbit curls + slightly pointed Hobbit ears."""
    make_uv_sphere("HobbitHairCap", 0.86, scale=(1.06, 1.06, 0.95), loc=(-0.05, 0.0, 0.78), mat=hair_mat, parent=head_piv)
    curl_spots = [
        (0.48, 0.0, 1.04, 0.32),
        (0.42, 0.36, 0.98, 0.30),
        (0.42, -0.36, 0.98, 0.30),
        (0.15, 0.68, 0.78, 0.32),
        (0.15, -0.68, 0.78, 0.32),
        (-0.22, 0.70, 0.56, 0.33),
        (-0.22, -0.70, 0.56, 0.33),
        (-0.56, 0.42, 0.42, 0.34),
        (-0.56, -0.42, 0.42, 0.34),
        (-0.64, 0.0, 0.36, 0.36),
    ]
    for idx, (cx, cy, cz, cr) in enumerate(curl_spots):
        make_uv_sphere(f"HobbitCurl_{idx}", cr, loc=(cx, cy, cz), mat=hair_mat, parent=head_piv)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"HobbitEar_{side}", (0.24, 0.14, 0.22), loc=(0.05, y_s * 0.78, 0.52), rot=(math.radians(y_s * 14), 0, math.radians(y_s * -12)), mat=skin_mat, parent=head_piv, bevel=0.04)


def build_frodo():
    """Frodo: Curly dark-espresso brown Hobbit hair + youthful clean-shaven face."""
    reset_scene()
    m = build_shared_materials()
    hair_frodo = make_material("HairFrodoDarkBrown", (0.048, 0.026, 0.012, 1.0), metallic=0.02, roughness=0.56)
    eye_blue = make_material("EyeBlue", (0.04, 0.12, 0.28, 1.0), metallic=0.0, roughness=0.30)

    _, _, head_piv = build_skater_rig(m)
    add_face_features(head_piv, m["skin"], eye_blue, hair_frodo)
    add_hobbit_curls(head_piv, hair_frodo, m["skin"])
    save_blend_and_glb("frodo")


def build_pippin():
    """Pippin: Tousled sandy-auburn / light-brown Hobbit curls."""
    reset_scene()
    m = build_shared_materials()
    hair_pippin = make_material("HairPippinSandy", (0.26, 0.13, 0.042, 1.0), metallic=0.03, roughness=0.54)
    eye_dark = make_material("EyeDark", (0.03, 0.06, 0.04, 1.0), metallic=0.0, roughness=0.30)

    _, _, head_piv = build_skater_rig(m)
    add_face_features(head_piv, m["skin"], eye_dark, hair_pippin)
    add_hobbit_curls(head_piv, hair_pippin, m["skin"])
    save_blend_and_glb("pippin")


def add_goalie_back_curls(head_piv, hair_mat):
    """Adds Hobbit curls peeking out from beneath the back & sides of the goalie mask."""
    curls = [
        (-0.68, 0.0, 0.28, 0.36),
        (-0.62, 0.44, 0.32, 0.33),
        (-0.62, -0.44, 0.32, 0.33),
        (-0.34, 0.72, 0.24, 0.29),
        (-0.34, -0.72, 0.24, 0.29),
    ]
    for idx, (cx, cy, cz, cr) in enumerate(curls):
        make_uv_sphere(f"GoalieHobbitCurl_{idx}", cr, loc=(cx, cy, cz), mat=hair_mat, parent=head_piv)


def build_merry():
    """Merry (Blue Goalie): Modern team-colored goalie mask + sandy golden-brown Hobbit curls."""
    reset_scene()
    m = build_shared_materials()
    hair_merry = make_material("HairMerrySandy", (0.36, 0.20, 0.055, 1.0), metallic=0.03, roughness=0.52)
    _, _, head_piv = build_goalie_rig(m)
    add_goalie_back_curls(head_piv, hair_merry)
    save_blend_and_glb("merry")


def build_sam():
    """Sam (Red Goalie): Modern team-colored goalie mask + warm honey-russet Hobbit curls."""
    reset_scene()
    m = build_shared_materials()
    hair_sam = make_material("HairSamHoney", (0.48, 0.27, 0.075, 1.0), metallic=0.03, roughness=0.52)
    _, _, head_piv = build_goalie_rig(m)
    add_goalie_back_curls(head_piv, hair_sam)
    save_blend_and_glb("sam")


# =============================================================================
# 4. ADDITIONAL CUSTOM MIDDLE-EARTH CHARACTERS
# =============================================================================
def build_faramir():
    """Faramir: Light warm brown Gondorian hair styled like Boromir + light brown scruff, leaner frame."""
    reset_scene()
    m = build_shared_materials()
    hair_light_brown = make_material("HairFaramirLightBrown", (0.36, 0.20, 0.072, 1.0), metallic=0.03, roughness=0.50)
    beard_light_brown = make_material("BeardFaramirLightBrown", (0.31, 0.17, 0.060, 1.0), metallic=0.02, roughness=0.60)
    eye_grey_blue = make_material("EyeGreyBlue", (0.06, 0.14, 0.22, 1.0), metallic=0.0, roughness=0.32)

    _, _, head_piv = build_skater_rig(m, body_w=0.94, head_scale=(0.99, 0.91, 1.08))
    add_face_features(head_piv, m["skin"], eye_grey_blue, hair_light_brown)

    # Center-parted light-brown Gondorian waves matching his brother Boromir's style
    make_uv_sphere("FaramirHairCrown", 0.84, scale=(1.04, 1.01, 0.93), loc=(-0.06, 0.0, 0.78), mat=hair_light_brown, parent=head_piv)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"FaramirTempleWave_{side}", (0.55, 0.26, 0.64), loc=(0.30, y_s * 0.60, 0.58), rot=(math.radians(y_s * 8), math.radians(12), math.radians(y_s * -10)), mat=hair_light_brown, parent=head_piv, bevel=0.10)
        make_box(f"FaramirSideHair_{side}", (0.62, 0.29, 0.98), loc=(-0.08, y_s * 0.70, 0.22), rot=(math.radians(y_s * -5), math.radians(-6), 0), mat=hair_light_brown, parent=head_piv, bevel=0.10)
    make_box("FaramirBackHair", (0.52, 1.42, 1.08), loc=(-0.53, 0.0, 0.20), rot=(0, math.radians(-10), 0), mat=hair_light_brown, parent=head_piv, bevel=0.14)

    # Trimmed light-brown Gondorian Ranger mustache & beard (slightly finer than Boromir's)
    make_box("FaramirMustache", (0.22, 0.54, 0.13), loc=(0.75, 0.0, 0.36), mat=beard_light_brown, parent=head_piv, bevel=0.04)
    make_box("FaramirJawBeard", (0.60, 0.96, 0.34), loc=(0.45, 0.0, 0.08), mat=beard_light_brown, parent=head_piv, bevel=0.10)
    make_box("FaramirChinBeard", (0.28, 0.44, 0.30), loc=(0.70, 0.0, 0.02), mat=beard_light_brown, parent=head_piv, bevel=0.08)

    save_blend_and_glb("faramir")


def build_eowyn():
    """Eowyn: Shieldmaiden of Rohan with flowing long golden-blonde wavy hair."""
    reset_scene()
    m = build_shared_materials()
    rohan_skin = make_material("SkinEowynFair", (0.95, 0.78, 0.65, 1.0), metallic=0.0, roughness=0.48)
    hair_blonde = make_material("HairEowynBlonde", (0.96, 0.80, 0.28, 1.0), metallic=0.05, roughness=0.40)
    eye_blue = make_material("EyeEowynBlue", (0.05, 0.16, 0.32, 1.0), metallic=0.0, roughness=0.28)

    _, _, head_piv = build_skater_rig(m, skin_mat=rohan_skin, body_w=0.92, head_scale=(0.98, 0.90, 1.05))
    add_face_features(head_piv, rohan_skin, eye_blue, hair_blonde)

    # Center-parted warm blonde crown
    make_uv_sphere("EowynHairCrown", 0.84, scale=(1.05, 1.02, 0.94), loc=(-0.07, 0.0, 0.79), mat=hair_blonde, parent=head_piv)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        # Soft blonde waves framing temples
        make_box(f"EowynFrontWave_{side}", (0.52, 0.24, 0.68), loc=(0.24, y_s * 0.64, 0.56), rot=(math.radians(y_s * 8), math.radians(10), math.radians(y_s * -8)), mat=hair_blonde, parent=head_piv, bevel=0.09)
        # Long wavy blonde locks draped forward over both shoulders
        make_box(f"EowynShoulderLock_{side}", (0.34, 0.28, 1.28), loc=(0.16, y_s * 0.66, -0.22), rot=(math.radians(y_s * -4), math.radians(8), 0), mat=hair_blonde, parent=head_piv, bevel=0.10)
        make_box(f"EowynSideMane_{side}", (0.58, 0.30, 1.56), loc=(-0.16, y_s * 0.72, -0.10), rot=(math.radians(y_s * -6), math.radians(-8), 0), mat=hair_blonde, parent=head_piv, bevel=0.11)

    # Full long wavy blonde hair cascading down her back
    make_box("EowynLongBackMane", (0.54, 1.52, 2.08), loc=(-0.64, 0.0, -0.32), rot=(0, math.radians(-12), 0), mat=hair_blonde, parent=head_piv, bevel=0.16)

    save_blend_and_glb("eowyn")


def build_arwen():
    """Arwen: Slimmer Elven silhouette + silky extra-long raven-black hair."""
    reset_scene()
    m = build_shared_materials()
    elf_skin = make_material("SkinArwenFair", (0.96, 0.80, 0.68, 1.0), metallic=0.0, roughness=0.46)
    hair_raven = make_material("HairArwenBlack", (0.016, 0.018, 0.026, 1.0), metallic=0.06, roughness=0.38)
    eye_violet_blue = make_material("EyeArwenBlue", (0.04, 0.10, 0.28, 1.0), metallic=0.0, roughness=0.26)

    _, _, head_piv = build_skater_rig(m, skin_mat=elf_skin, body_w=0.88, head_scale=(0.95, 0.87, 1.05))
    add_face_features(head_piv, elf_skin, eye_violet_blue, hair_raven)

    # Sleek center-parted raven-black Elven crown
    make_uv_sphere("ArwenHairCrown", 0.83, scale=(1.05, 0.99, 0.93), loc=(-0.08, 0.0, 0.79), mat=hair_raven, parent=head_piv)

    for side, y_s in (("L", 1.0), ("R", -1.0)):
        # Pointed Elven ears peeking out
        make_box(f"ArwenElfEar_{side}", (0.34, 0.15, 0.24), loc=(0.02, y_s * 0.76, 0.58), rot=(math.radians(y_s * 18), math.radians(-22), math.radians(y_s * -16)), mat=elf_skin, parent=head_piv, bevel=0.04)
        # Soft parted black temple waves framing her face cleanly
        make_box(f"ArwenFrontWave_{side}", (0.48, 0.22, 0.60), loc=(0.22, y_s * 0.62, 0.58), rot=(math.radians(y_s * 8), math.radians(10), math.radians(y_s * -8)), mat=hair_raven, parent=head_piv, bevel=0.08)
        # Swept-back Elven temple braids
        make_box(f"ArwenSideTress_{side}", (0.92, 0.19, 0.19), loc=(-0.12, y_s * 0.70, 0.64), rot=(0, math.radians(-10), math.radians(y_s * 8)), mat=hair_raven, parent=head_piv, bevel=0.06)
        # Long silky black locks draping over both shoulders
        make_box(f"ArwenShoulderLock_{side}", (0.30, 0.24, 1.38), loc=(0.16, y_s * 0.62, -0.26), rot=(0, math.radians(8), 0), mat=hair_raven, parent=head_piv, bevel=0.09)

    # Extra-long raven-black cascade down her back
    make_box("ArwenLongBackHair", (0.50, 1.42, 2.38), loc=(-0.66, 0.0, -0.44), rot=(0, math.radians(-12), 0), mat=hair_raven, parent=head_piv, bevel=0.16)

    save_blend_and_glb("arwen")


def build_haldir():
    """Haldir: Marchwarden of Lothlorien — long straight blonde Elven hair, broader-shouldered than Legolas."""
    reset_scene()
    m = build_shared_materials()
    elf_skin = make_material("SkinHaldirElf", (0.94, 0.76, 0.62, 1.0), metallic=0.0, roughness=0.50)
    hair_haldir = make_material("HairHaldirBlonde", (0.90, 0.75, 0.26, 1.0), metallic=0.06, roughness=0.38)
    lorien_silver = make_material("LorienSilverClasp", (0.86, 0.89, 0.94, 1.0), metallic=0.68, roughness=0.25)
    eye_dark = make_material("EyeHaldirBlue", (0.04, 0.11, 0.22, 1.0), metallic=0.0, roughness=0.30)

    _, _, head_piv = build_skater_rig(m, skin_mat=elf_skin, body_w=1.06, head_scale=(1.03, 0.97, 1.08))
    add_face_features(head_piv, elf_skin, eye_dark, hair_haldir)

    # Sleek pulled-back blonde Marchwarden crown
    make_uv_sphere("HaldirHairCrown", 0.86, scale=(1.08, 1.04, 0.93), loc=(-0.09, 0.0, 0.80), mat=hair_haldir, parent=head_piv)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"HaldirElfEar_{side}", (0.34, 0.16, 0.24), loc=(0.02, y_s * 0.82, 0.58), rot=(math.radians(y_s * 18), math.radians(-22), math.radians(y_s * -16)), mat=elf_skin, parent=head_piv, bevel=0.04)
        make_box(f"HaldirTempleSweep_{side}", (0.96, 0.22, 0.24), loc=(-0.14, y_s * 0.76, 0.64), rot=(0, math.radians(-10), math.radians(y_s * 8)), mat=hair_haldir, parent=head_piv, bevel=0.06)
        make_box(f"HaldirShoulderStrand_{side}", (0.30, 0.26, 1.15), loc=(0.18, y_s * 0.70, -0.20), rot=(0, math.radians(8), 0), mat=hair_haldir, parent=head_piv, bevel=0.08)

    # Broad straight blonde cape of hair down his back + Lorien silver clasp
    make_box("HaldirLongBackHair", (0.52, 1.60, 2.22), loc=(-0.68, 0.0, -0.36), rot=(0, math.radians(-12), 0), mat=hair_haldir, parent=head_piv, bevel=0.16)
    make_box("HaldirBackClasp", (0.30, 0.52, 0.18), loc=(-0.78, 0.0, 0.22), rot=(0, math.radians(-12), 0), mat=lorien_silver, parent=head_piv, bevel=0.04)

    save_blend_and_glb("haldir")


def build_eomer():
    """Eomer: Marshal of the Riddermark — iconic Rohirrim helmet with flowing horsehair crest + long dark blonde hair & beard."""
    reset_scene()
    m = build_shared_materials()
    hair_dark_blonde = make_material("HairEomerDarkBlonde", (0.48, 0.33, 0.10, 1.0), metallic=0.04, roughness=0.48)
    beard_dark_blonde = make_material("BeardEomerDarkBlonde", (0.42, 0.28, 0.085, 1.0), metallic=0.03, roughness=0.58)
    rohan_steel = make_material("RohirrimHelmSteel", (0.28, 0.30, 0.33, 1.0), metallic=0.65, roughness=0.28)
    rohan_gold = make_material("RohirrimHelmBronzeGold", (0.76, 0.54, 0.15, 1.0), metallic=0.68, roughness=0.26)
    plume_horsehair = make_material("RohirrimPlumeCream", (0.88, 0.80, 0.58, 1.0), metallic=0.02, roughness=0.55)
    eye_dark = make_material("EyeDark", (0.03, 0.06, 0.08, 1.0), metallic=0.0, roughness=0.32)

    _, _, head_piv = build_skater_rig(m, body_w=1.03)
    add_face_features(head_piv, m["skin"], eye_dark, hair_dark_blonde)

    # Rohirrim Marshal Helmet: steel dome + gilded Rohirrim brow band, nasal guard, swept cheekplates & neck guard
    make_uv_sphere("RohirrimHelmDome", 0.90, scale=(1.10, 1.04, 1.06), loc=(-0.02, 0.0, 0.88), mat=rohan_steel, parent=head_piv)
    make_box("RohirrimBrowBand", (0.96, 1.66, 0.24), loc=(0.36, 0.0, 0.86), mat=rohan_gold, parent=head_piv, bevel=0.05)
    make_box("RohirrimNasalGuard", (0.20, 0.20, 0.48), loc=(0.88, 0.0, 0.66), mat=rohan_gold, parent=head_piv, bevel=0.04)
    make_box("RohirrimNeckFlange", (0.50, 1.62, 0.54), loc=(-0.58, 0.0, 0.50), rot=(0, math.radians(-16), 0), mat=rohan_steel, parent=head_piv, bevel=0.07)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"RohirrimCheekGuard_{side}", (0.72, 0.24, 0.76), loc=(0.44, y_s * 0.76, 0.44), rot=(math.radians(y_s * -8), math.radians(12), 0), mat=rohan_gold, parent=head_piv, bevel=0.06)

    # Iconic high bronze Rohirrim comb arch + flowing horsehair plume trailing down the back!
    make_box("RohirrimCrestArch", (1.46, 0.24, 0.36), loc=(-0.02, 0.0, 1.62), rot=(0, math.radians(4), 0), mat=rohan_gold, parent=head_piv, bevel=0.06)
    make_box("RohirrimPlumeTop", (1.52, 0.20, 0.42), loc=(-0.10, 0.0, 1.92), rot=(0, math.radians(-6), 0), mat=plume_horsehair, parent=head_piv, bevel=0.08)
    make_box("RohirrimPlumeTail", (0.48, 0.24, 1.55), loc=(-0.86, 0.0, 1.05), rot=(0, math.radians(-22), 0), mat=plume_horsehair, parent=head_piv, bevel=0.09)

    # Long dark-blonde hair cascading out from beneath the Rohirrim helmet over shoulders & back
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"EomerShoulderHair_{side}", (0.44, 0.30, 1.24), loc=(0.04, y_s * 0.74, -0.18), rot=(math.radians(y_s * -6), math.radians(6), 0), mat=hair_dark_blonde, parent=head_piv, bevel=0.10)
    make_box("EomerLongBackHair", (0.56, 1.58, 1.56), loc=(-0.64, 0.0, -0.22), rot=(0, math.radians(-14), 0), mat=hair_dark_blonde, parent=head_piv, bevel=0.15)

    # Dark-blonde Rohirrim mustache & trimmed jawline beard
    make_box("EomerMustache", (0.24, 0.58, 0.14), loc=(0.77, 0.0, 0.36), mat=beard_dark_blonde, parent=head_piv, bevel=0.04)
    make_box("EomerJawBeard", (0.62, 1.02, 0.34), loc=(0.46, 0.0, 0.06), mat=beard_dark_blonde, parent=head_piv, bevel=0.10)
    make_box("EomerChinBeard", (0.30, 0.46, 0.30), loc=(0.72, 0.0, 0.02), mat=beard_dark_blonde, parent=head_piv, bevel=0.08)

    save_blend_and_glb("eomer")


def build_azog():
    """Azog the Defiler: Giant Pale Orc with a large chalk-white bald head, heavy brow ridge, prominent facial scars & tusks."""
    reset_scene()
    m = build_shared_materials()
    pale_orc_skin = make_material("SkinAzogWhite", (0.91, 0.92, 0.93, 1.0), metallic=0.02, roughness=0.46)
    scar_crimson = make_material("AzogBattleScar", (0.24, 0.05, 0.06, 1.0), metallic=0.0, roughness=0.58)
    orc_eye = make_material("EyeAzogPaleIce", (0.70, 0.88, 1.0, 1.0), metallic=0.05, roughness=0.16)
    orc_pupil = make_material("EyeAzogPupil", (0.03, 0.04, 0.06, 1.0), metallic=0.0, roughness=0.22)
    tusk_ivory = make_material("AzogTuskIvory", (0.95, 0.92, 0.80, 1.0), metallic=0.04, roughness=0.35)

    # Massive white bald head (Rx=1.145, Ry=1.113, Rz=1.166 around z=0.55) + broad muscular Pale Orc torso
    _, _, head_piv = build_skater_rig(
        m,
        skin_mat=pale_orc_skin,
        body_w=1.18,
        head_radius=1.06,
        head_scale=(1.08, 1.05, 1.10),
    )

    # Heavy scowling white Orc brow ridge, broad square jaw & flattened nose
    make_box("AzogBrowRidge", (0.52, 1.56, 0.30), loc=(0.94, 0.0, 0.88), rot=(0, math.radians(14), 0), mat=pale_orc_skin, parent=head_piv, bevel=0.08)
    make_box("AzogHeavyJaw", (0.96, 1.48, 0.60), loc=(0.62, 0.0, 0.02), mat=pale_orc_skin, parent=head_piv, bevel=0.14)
    make_box("AzogBroadNose", (0.34, 0.38, 0.28), loc=(1.10, 0.0, 0.56), rot=(0, math.radians(-8), 0), mat=pale_orc_skin, parent=head_piv, bevel=0.07)

    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_uv_sphere(f"AzogEye_{side}", 0.125, loc=(1.06, y_s * 0.38, 0.68), mat=orc_eye, parent=head_piv)
        make_uv_sphere(f"AzogPupil_{side}", 0.062, loc=(1.17, y_s * 0.38, 0.68), mat=orc_pupil, parent=head_piv)
        # Pointed jagged Pale Orc ears
        make_box(f"AzogOrcEar_{side}", (0.44, 0.22, 0.38), loc=(-0.02, y_s * 1.12, 0.62), rot=(math.radians(y_s * 22), math.radians(-18), math.radians(y_s * -14)), mat=pale_orc_skin, parent=head_piv, bevel=0.04)
        # Lower Orc fangs / tusks jutting upward from jaw
        make_cylinder(f"AzogTusk_{side}", 0.078, 0.018, 0.36, loc=(1.10, y_s * 0.36, 0.26), rot=(math.radians(y_s * -8), math.radians(-16), 0), segments=10, mat=tusk_ivory, parent=head_piv)

    # Prominent exterior Defiler battle scars hugging Azog's pale white skull, brow & cheeks flush on the skin:
    scar_crimson = make_material("AzogBattleScar", (0.38, 0.11, 0.12, 1.0), metallic=0.0, roughness=0.58)

    def azog_skin_scar(name, y0, z0, length, width=0.058, roll_deg=0.0, x_extra=0.0):
        ny = y0 / 1.1130
        nz = (z0 - 0.55) / 1.1660
        nx = math.sqrt(max(0.12, 1.0 - ny * ny - nz * nz))
        x_surf = 1.1448 * nx + x_extra
        pitch = -math.atan2(nz / 1.1660, nx / 1.1448)
        yaw = math.atan2(ny / 1.1130, nx / 1.1448)
        make_box(
            name,
            (0.055, width, length),
            loc=(x_surf + 0.012, y0, z0),
            rot=(math.radians(roll_deg), pitch, yaw),
            mat=scar_crimson,
            parent=head_piv,
            bevel=0.012,
        )

    # 1. Iconic long slash cutting across left forehead & brow Ridge, continuing below left eye down left cheek
    azog_skin_scar("AzogSlashLeftForehead", 0.34, 1.08, 0.34, width=0.062, roll_deg=-14)
    make_box("AzogSlashLeftBrow", (0.06, 0.065, 0.28), loc=(1.19, 0.38, 0.88), rot=(math.radians(-12), math.radians(12), 0), mat=scar_crimson, parent=head_piv, bevel=0.012)
    azog_skin_scar("AzogSlashLeftCheek", 0.42, 0.44, 0.38, width=0.062, roll_deg=10, x_extra=0.03)
    # 2. Carved V-shaped Defiler brand on forehead + horizontal nose-bridge stitch scar
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        azog_skin_scar(f"AzogForeheadBrand_{side}", y_s * 0.18, 1.14, 0.34, width=0.054, roll_deg=y_s * -26)
    azog_skin_scar("AzogNoseBridgeScar", 0.0, 0.68, 0.055, width=0.42, roll_deg=6, x_extra=0.02)
    # 3. Parallel jagged blade scars across right cheek
    azog_skin_scar("AzogRightCheekScar1", -0.46, 0.48, 0.36, width=0.058, roll_deg=-24, x_extra=0.02)
    azog_skin_scar("AzogRightCheekScar2", -0.58, 0.34, 0.30, width=0.052, roll_deg=-26, x_extra=0.03)

    save_blend_and_glb("azog")


def build_balin():
    """Balin: Venerable Dwarf Lord with swept-back silver-grey hair & magnificent long forked grey beard."""
    reset_scene()
    m = build_shared_materials()
    hair_grey = make_material("HairBalinGrey", (0.58, 0.60, 0.64, 1.0), metallic=0.04, roughness=0.54)
    beard_silver = make_material("BeardBalinSilverGrey", (0.68, 0.70, 0.74, 1.0), metallic=0.04, roughness=0.52)
    dwarf_gold = make_material("BalinBeardGold", (0.82, 0.60, 0.16, 1.0), metallic=0.65, roughness=0.28)
    eye_dark = make_material("EyeDark", (0.03, 0.03, 0.04, 1.0), metallic=0.0, roughness=0.32)

    _, _, head_piv = build_skater_rig(m, body_w=1.05)
    add_face_features(head_piv, m["skin"], eye_dark, beard_silver)
    # Extra bushy Dwarven eyebrows
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"BalinBushyBrow_{side}", (0.18, 0.34, 0.12), loc=(0.76, y_s * 0.28, 0.78), rot=(math.radians(y_s * -8), 0, 0), mat=beard_silver, parent=head_piv, bevel=0.04)

    # Venerable swept-back silver-grey hair along sides and back (leaving dignified high forehead)
    make_uv_sphere("BalinHairBackCrown", 0.84, scale=(0.98, 1.06, 0.92), loc=(-0.18, 0.0, 0.74), mat=hair_grey, parent=head_piv)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"BalinSideHair_{side}", (0.64, 0.32, 0.96), loc=(-0.08, y_s * 0.74, 0.24), rot=(math.radians(y_s * -6), math.radians(-8), 0), mat=hair_grey, parent=head_piv, bevel=0.10)
    make_box("BalinBackHair", (0.54, 1.56, 1.08), loc=(-0.58, 0.0, 0.14), rot=(0, math.radians(-12), 0), mat=hair_grey, parent=head_piv, bevel=0.14)

    # Lush wide silver-grey mustache + LONG cascading forked grey Dwarven beard!
    make_box("BalinMustache", (0.36, 1.06, 0.26), loc=(0.82, 0.0, 0.34), mat=beard_silver, parent=head_piv, bevel=0.09)
    make_box("BalinBeardUpper", (0.64, 1.28, 0.76), loc=(0.64, 0.0, -0.06), mat=beard_silver, parent=head_piv, bevel=0.16)
    make_box("BalinBeardMid", (0.56, 1.12, 0.88), loc=(0.76, 0.0, -0.66), rot=(0, math.radians(8), 0), mat=beard_silver, parent=head_piv, bevel=0.14)
    make_box("BalinBeardLongCenter", (0.42, 0.50, 0.86), loc=(0.86, 0.0, -1.28), rot=(0, math.radians(10), 0), mat=hair_grey, parent=head_piv, bevel=0.10)
    for side, y_s in (("L", 1.0), ("R", -1.0)):
        make_box(f"BalinBeardFork_{side}", (0.38, 0.36, 0.84), loc=(0.84, y_s * 0.38, -1.24), rot=(math.radians(y_s * -6), math.radians(10), 0), mat=beard_silver, parent=head_piv, bevel=0.09)
        make_box(f"BalinBeardClasp_{side}", (0.42, 0.40, 0.13), loc=(0.84, y_s * 0.38, -1.00), rot=(math.radians(y_s * -6), math.radians(10), 0), mat=dwarf_gold, parent=head_piv, bevel=0.03)

    save_blend_and_glb("balin")


# =============================================================================
# 5. GOAL NET & PUCK MODELS
# =============================================================================
def build_goal_net():
    reset_scene()
    iron_red = make_material("GoalIronRed", (0.86, 0.15, 0.15, 1.0), metallic=0.45, roughness=0.28)
    base_white = make_material("GoalBaseWhite", (0.95, 0.97, 0.99, 1.0), metallic=0.1, roughness=0.45)
    net_mat = make_material("GoalNetting", (0.94, 0.96, 0.99, 0.36), metallic=0.0, roughness=0.75)

    root = create_empty("GoalNetRoot", (0, 0, 0))

    half_w = 6.8
    depth = 4.8
    height = 5.4
    post_r = 0.36

    make_cylinder("PostLeft", post_r, post_r, height, loc=(0.0, half_w, height * 0.5), mat=iron_red, parent=root)
    make_cylinder("PostRight", post_r, post_r, height, loc=(0.0, -half_w, height * 0.5), mat=iron_red, parent=root)
    make_cylinder("Crossbar", post_r, post_r, half_w * 2 + post_r, loc=(0.0, 0.0, height), rot=(math.radians(90), 0, 0), mat=iron_red, parent=root)

    shelf_d = depth * 0.72
    for y_s in (half_w, -half_w):
        make_cylinder(f"TopShelf_{y_s}", post_r * 0.8, post_r * 0.8, shelf_d, loc=(-shelf_d * 0.5, y_s, height), rot=(0, math.radians(90), 0), mat=iron_red, parent=root)
        make_cylinder(f"BaseRail_{y_s}", post_r * 0.9, post_r * 0.9, depth, loc=(-depth * 0.5, y_s * 0.96, 0.28), rot=(0, math.radians(90), 0), mat=base_white, parent=root)

    make_cylinder("TopBackBar", post_r * 0.8, post_r * 0.8, half_w * 1.88, loc=(-shelf_d, 0.0, height), rot=(math.radians(90), 0, 0), mat=iron_red, parent=root)
    make_cylinder("BackBottomBar", post_r * 0.95, post_r * 0.95, half_w * 1.92, loc=(-depth, 0.0, 0.28), rot=(math.radians(90), 0, 0), mat=base_white, parent=root)
    make_cylinder("CenterBackSpine", post_r * 0.75, post_r * 0.75, math.hypot(height - 0.28, depth - shelf_d), loc=(-(shelf_d + depth) * 0.5, 0.0, height * 0.52), rot=(0, math.atan2(depth - shelf_d, height - 0.28), 0), mat=iron_red, parent=root)

    make_box("NetBackPanel", (0.08, half_w * 1.9, height - 0.25), loc=(-depth * 0.86, 0.0, height * 0.5), rot=(0, math.radians(-14), 0), mat=net_mat, parent=root, bevel=0)
    make_box("NetTopPanel", (shelf_d, half_w * 1.92, 0.08), loc=(-shelf_d * 0.5, 0.0, height - 0.04), mat=net_mat, parent=root, bevel=0)
    for side, y_s in (("L", half_w * 0.97), ("R", -half_w * 0.97)):
        make_box(f"NetSidePanel_{side}", (depth * 0.88, 0.08, height - 0.25), loc=(-depth * 0.44, y_s, height * 0.5), mat=net_mat, parent=root, bevel=0)

    save_blend_and_glb("goal_net")


def build_puck():
    reset_scene()
    rubber = make_material("PuckRubber", (0.01, 0.01, 0.015, 1.0), metallic=0.02, roughness=0.55)

    root = create_empty("PuckRoot", (0, 0, 0))
    puck = make_cylinder("PuckBody", 0.56, 0.56, 0.30, loc=(0, 0, 0.15), segments=28, mat=rubber, parent=root)
    add_bevel(puck, width=0.03, segments=2)

    save_blend_and_glb("puck")


if __name__ == "__main__":
    import sys

    only_new = "--only-new" in sys.argv
    if not only_new:
        build_skater()
        build_goalie()
        build_aragorn()
        build_legolas()
        build_frodo()
        build_merry()
        build_boromir()
        build_gimli()
        build_pippin()
        build_sam()
        build_goal_net()
        build_puck()

    build_faramir()
    build_eowyn()
    build_arwen()
    build_haldir()
    build_eomer()
    build_azog()
    build_balin()
    print("=== All 19 3D Hockey & Middle-earth Assets Generated Successfully ===")
