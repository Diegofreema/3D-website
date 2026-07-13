"""Run in Blender with: blender --background --python blender/create_packaging.py"""

from pathlib import Path
import bpy

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "models"
OUT.mkdir(parents=True, exist_ok=True)

COLORS = {
    "ink": (0.009, 0.009, 0.008, 1),
    "paper": (0.991, 0.947, 0.855, 1),
    "red": (0.667, 0.029, 0.010, 1),
    "blue": (0.009, 0.091, 0.637, 1),
    "silver": (0.485, 0.497, 0.468, 1),
}


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def make_material(name, color, metallic=0.0, roughness=0.52):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = color
    mat.metallic = metallic
    mat.roughness = roughness
    return mat


MATS = {name: make_material(name, value) for name, value in COLORS.items()}
MATS["silver"].metallic = 0.75
MATS["silver"].roughness = 0.3


def cube(name, scale, location, material):
    bpy.ops.mesh.primitive_cube_add(location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(MATS[material])
    bevel = obj.modifiers.new("Packaging edge", "BEVEL")
    bevel.width = 0.015
    bevel.segments = 2
    return obj


def export(name):
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / name),
        export_format="GLB",
        export_apply=True,
        export_yup=True,
    )


def brand_box():
    clear_scene()
    cube("Printed carton", (0.625, 1.1, 0.31), (0, 0, 0), "blue")
    cube("Front mark", (0.37, 0.37, 0.015), (0, -0.42, 0.325), "ink")
    export("brand-box.glb")


def web_carton():
    clear_scene()
    cube("Carton body", (0.46, 0.78, 0.34), (0, -0.24, 0), "paper")
    roof = cube("Folded roof", (0.46, 0.28, 0.34), (0, 0.82, 0), "paper")
    roof.rotation_euler[1] = 0.18
    cube("Front window", (0.26, 0.35, 0.015), (0, -0.18, 0.355), "ink")
    export("web-carton.glb")


def motion_can():
    clear_scene()
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.58, depth=1.55)
    can = bpy.context.object
    can.name = "Printed can"
    can.data.materials.append(MATS["red"])
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.592, depth=0.46, location=(0, 0, 0.18))
    bpy.context.object.data.materials.append(MATS["ink"])
    export("motion-can.glb")


def campaign_pouch():
    clear_scene()
    cube("Foil pouch", (0.575, 0.875, 0.11), (0, 0, 0), "silver")
    cube("Top seal", (0.63, 0.08, 0.15), (0, 0.88, 0), "silver")
    cube("Front label", (0.35, 0.37, 0.015), (0, -0.04, 0.128), "ink")
    export("campaign-pouch.glb")


brand_box()
web_carton()
motion_can()
campaign_pouch()
print(f"Exported packaging models to {OUT}")
